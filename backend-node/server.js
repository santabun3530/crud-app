// const express = require("express");
// const { MongoClient } = require("mongodb");
// const cors = require("cors");
// const { sendUserMessage } = require("./rabbitmq_publisher");
// const { connectRabbitMQ } = require("./create_rabbitmq");


// const app = express();
// app.use(cors());
// app.use(express.json());

// const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/";
// let usersCollection;

// MongoClient.connect(mongoUri)
//   .then(client => {
//     const db = client.db("crud_db");
//     usersCollection = db.collection("users");
//     console.log("Connected to MongoDB in Node backend");
//   })
//   .catch(err => console.error(err));

// app.post("/users", async (req, res) => {
//   try {
//     const user = req.body;
//     await usersCollection.insertOne(user);
//     // Send user to RabbitMQ
//     sendUserMessage(user);

//     res.json({ message: "User created", user });
//   } catch (error) {
//     res.status(500).json({ error: "Failed to create user" });
//   }
// });

// app.listen(5000, () => {
//   console.log("Node backend running on port 5000");
// });



// const express = require("express");
// const { MongoClient } = require("mongodb");
// const cors = require("cors");
// const amqp = require("amqplib"); // <-- Add this

// const app = express();
// app.use(cors());
// app.use(express.json());

// const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/";
// let usersCollection;

// // ---------------- RabbitMQ Setup ----------------
// const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://user:password@rabbitmq:5672";
// let channel;

// async function connectRabbitMQ() {
//   try {
//     const connection = await amqp.connect(RABBITMQ_URL);
//     channel = await connection.createChannel();
//     await channel.assertQueue("users_queue");
//     console.log("Connected to RabbitMQ");
//   } catch (err) {
//     console.error("RabbitMQ connection error:", err);
//   }
// }
// connectRabbitMQ();

// // ---------------- MongoDB Setup ----------------
// MongoClient.connect(mongoUri)
//   .then(client => {
//     const db = client.db("crud_db");
//     usersCollection = db.collection("users");
//     console.log("Connected to MongoDB in Node backend");
//   })
//   .catch(err => console.error(err));

// // ---------------- API Endpoints ----------------
// app.post("/users", async (req, res) => {
//   try {
//     const user = req.body;
//     await usersCollection.insertOne(user);

//     // Publish user to RabbitMQ queue
//     if (channel) {
//       channel.sendToQueue("users_queue", Buffer.from(JSON.stringify(user)));
//       console.log("User published to RabbitMQ:", user);
//     }

//     res.json({ message: "User created", user });
//   } catch (error) {
//     res.status(500).json({ error: "Failed to create user" });
//   }
// });

// // ---------------- Server ----------------
// app.listen(5000, () => {
//   console.log("Node backend running on port 5000");
// });


const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
const { connectRabbitMQ, sendUserMessage } = require("./rabbitmq_publisher");

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/";
let usersCollection;

async function startServer() {
  try {
    // Connect to MongoDB
    const mongoClient = await MongoClient.connect(mongoUri);
    const db = mongoClient.db("crud_db");
    usersCollection = db.collection("users");
    console.log("✅ Connected to MongoDB in Node backend");

    // Connect to RabbitMQ
    await connectRabbitMQ();

    // Routes
    app.post("/users", async (req, res) => {
      try {
        const user = req.body;
        await usersCollection.insertOne(user);
        sendUserMessage(user);
        res.json({ message: "User created", user });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create user" });
      }
    });

    // Start HTTP server
    app.listen(5000, "0.0.0.0", () => {
      console.log("🚀 Node backend running on port 5000");
    });

  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

startServer();
