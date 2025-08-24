from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pymongo import MongoClient
from bson import ObjectId, json_util
from bson.errors import InvalidId
from fastapi.middleware.cors import CORSMiddleware
import os
import json
from kafka_producer import send_to_kafka
from typing import Optional
import time

app = FastAPI()

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB Setup (Lazy with retries)
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017/crud_db")

def get_mongo_client():
    """Get MongoClient with retries."""
    retries = 5
    for attempt in range(retries):
        try:
            client = MongoClient(MONGO_URI)
            client.admin.command('ping')  # Test connection
            return client
        except Exception as e:
            print(f"MongoDB connection attempt {attempt + 1}/{retries} failed: {str(e)}")
            if attempt < retries - 1:
                time.sleep(2)
    raise Exception("Failed to connect to MongoDB after retries")

# Use lazy client
client = None  # Will be initialized on first use
db = None
items_col = None

def init_db():
    global client, db, items_col
    if client is None:
        client = get_mongo_client()
        db = client.crud_db  # Align with MONGO_URI
        items_col = db.items

# KAFKA_TOPIC = os.getenv("KAFKA_TOPIC", "items-topic")  # Uncomment if switching to single topic from env

# Models
class Item(BaseModel):
    name: str
    description: Optional[str] = None

# Helper Functions
def serialize_mongo(item):
    """Convert MongoDB document to JSON-serializable dict"""
    return json.loads(json_util.dumps(item)) if item else {}

# Routes
@app.get("/items")
def get_items():
    init_db()
    return [serialize_mongo(item) for item in items_col.find()]

@app.get("/items/{item_id}")
def get_item(item_id: str):
    init_db()
    try:
        item = items_col.find_one({"_id": ObjectId(item_id)})
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        return serialize_mongo(item)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID format")

@app.post("/items")
async def create_item(item: Item):
    init_db()
    result = items_col.insert_one(item.dict())
    created_item = items_col.find_one({"_id": result.inserted_id})
    serialized = serialize_mongo(created_item)
    send_to_kafka("item_created", serialized)  # Or send_to_kafka(KAFKA_TOPIC, serialized) if using single topic
    return {"message": "Item created", "item": serialized}

@app.put("/items/{item_id}")
def update_item(item_id: str, item: Item):
    init_db()
    try:
        result = items_col.update_one(
            {"_id": ObjectId(item_id)},
            {"$set": item.dict(exclude_unset=True)}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Item not found")
        updated = items_col.find_one({"_id": ObjectId(item_id)})
        send_to_kafka("item_updated", serialize_mongo(updated))  # Or send_to_kafka(KAFKA_TOPIC, serialize_mongo(updated))
        return serialize_mongo(updated)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID format")

@app.delete("/items/{item_id}")
def delete_item(item_id: str):
    init_db()
    try:
        deleted = items_col.find_one_and_delete({"_id": ObjectId(item_id)})
        if not deleted:
            raise HTTPException(status_code=404, detail="Item not found")
        send_to_kafka("item_deleted", serialize_mongo(deleted))  # Or send_to_kafka(KAFKA_TOPIC, serialize_mongo(deleted))
        return {"message": "Item deleted"}
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID format")