const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/";
let usersCollection;

MongoClient.connect(mongoUri)
  .then(client => {
    const db = client.db("crud_db");
    usersCollection = db.collection("users");
    console.log("Connected to MongoDB in Node backend");
  })
  .catch(err => console.error(err));

app.post("/users", async (req, res) => {
  try {
    const user = req.body;
    await usersCollection.insertOne(user);
    res.json({ message: "User created", user });
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
});

app.listen(5000, () => {
  console.log("Node backend running on port 5000");
});
