module.exports = { connectRabbitMQ, sendUserMessage };
// rabbitmq_publisher.js
const amqp = require("amqplib");
const retry = require("async-retry"); // Install with: npm install async-retry

let channel;

async function connectRabbitMQ() {
  await retry(
    async () => {
      try {
        const connection = await amqp.connect(
          process.env.RABBITMQ_URI || "amqp://guest:guest@rabbitmq:5672/"
        );
        channel = await connection.createChannel();
        await channel.assertQueue("user_created", { durable: true });
        console.log("✅ Connected to RabbitMQ");
      } catch (error) {
        console.error("❌ RabbitMQ connection failed, retrying...");
        throw error; // Retry
      }
    },
    {
      retries: 5,     // Try 5 times
      minTimeout: 1000, // Wait 1s between retries
      maxTimeout: 5000, // Max 5s between retries
    }
  );
}

// ... rest of the code ...

// Send message to RabbitMQ
function sendUserMessage(user) {
  if (!channel) {
    throw new Error("❌ RabbitMQ channel is not ready!");
  }
  channel.sendToQueue("user_created", Buffer.from(JSON.stringify(user)), {
    persistent: true,
  });
  console.log("📤 Sent message to RabbitMQ:", user);
}
