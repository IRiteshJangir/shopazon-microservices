import amqp from "amqplib";

let connection = null;
let channel = null;

export const connectRabbitMQ = async () => {
  try {
    const url = process.env.RABBITMQ_URL || "amqp://rabbitmq:5672";
    connection = await amqp.connect(url);
    channel = await connection.createChannel();
    await channel.assertQueue("order_events", { durable: true });

    console.log("Order Service connected to RabbitMQ successfully");

    // Agar connection ya channel close ho jaye toh reset karke reconnect karein
    connection.on("close", () => {
      console.error("RabbitMQ connection closed. Reconnecting in 5s...");
      channel = null;
      setTimeout(connectRabbitMQ, 5000);
    });

    channel.on("close", () => {
      console.error("RabbitMQ channel closed");
      channel = null;
    });

    connection.on("error", (err) => {
      console.error("RabbitMQ connection error:", err.message);
    });
  } catch (error) {
    console.error("RabbitMQ connection failed:", error.message);
    setTimeout(connectRabbitMQ, 5000);
  }
};

export const publishOrderEvent = async (eventData) => {
  // Agar channel close hai toh publish karne se pehle reconnect karein
  if (!channel) {
    await connectRabbitMQ();
  }

  channel.sendToQueue("order_events", Buffer.from(JSON.stringify(eventData)), {
    persistent: true,
  });
  console.log(`Published event to order_events: ${eventData.event}`);
};
