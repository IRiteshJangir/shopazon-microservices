import amqp from "amqplib";
import dotenv from "dotenv";

dotenv.config();

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://rabbitmq:5672";
const QUEUE_NAME = "order_events";

const startWorker = async () => {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log(`Notification Service listening on queue: ${QUEUE_NAME}...`);

    channel.consume(QUEUE_NAME, (msg) => {
      if (msg !== null) {
        const data = JSON.parse(msg.content.toString());

        console.log("------------------------------------------");
        console.log("📩 NEW NOTIFICATION EVENT RECEIVED:");
        console.log(`Event: ${data.event}`);
        console.log(`Order ID: ${data.orderId}`);
        console.log(`User ID: ${data.userId}`);
        console.log(`Total Amount: ₹${data.totalAmount}`);
        console.log(`Status: ${data.status}`);
        console.log("Action: Confirmation email/SMS sent (simulated)");
        console.log("------------------------------------------");

        // Message acknowledge karein taaki queue se safely remove ho jaye
        channel.ack(msg);
      }
    });
  } catch (error) {
    console.error("Notification Worker Error:", error.message);
    console.log("Retrying in 5 seconds...");
    setTimeout(startWorker, 5000);
  }
};

startWorker();
