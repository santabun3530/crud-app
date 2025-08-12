from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pymongo import MongoClient
from bson.objectid import ObjectId
from bson.errors import InvalidId
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI()

# Allow CORS for frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017/")
client = MongoClient(MONGO_URI)
db = client.crud_db
items_col = db.items

class Item(BaseModel):
    name: str
    description: str | None = None

def item_helper(item) -> dict:
    return {
        "id": str(item["_id"]),
        "name": item["name"],
        "description": item.get("description"),
    }

@app.get("/items")
def get_items():
    items = items_col.find()
    return [item_helper(item) for item in items]

@app.post("/items")
def create_item(item: Item):
    result = items_col.insert_one(item.dict())
    new_item = items_col.find_one({"_id": result.inserted_id})
    return item_helper(new_item)

@app.put("/items/{item_id}")
def update_item(item_id: str, item: Item):
    try:
        oid = ObjectId(item_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID format")

    result = items_col.update_one({"_id": oid}, {"$set": item.dict()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    updated_item = items_col.find_one({"_id": oid})
    return item_helper(updated_item)

@app.delete("/items/{item_id}")
def delete_item(item_id: str):
    try:
        oid = ObjectId(item_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID format")

    result = items_col.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item deleted"}
