import dotenv from "dotenv";
import app from "./app";
import schedulerService from "./services/scheduler.service";

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);

  // Start the notification scheduler
  schedulerService.start();
});

// Graceful shutdown
const gracefulShutdown = () => {
  console.log("👋 Shutting down gracefully...");

  // Stop the scheduler
  schedulerService.stop();

  // Close server
  server.close(() => {
    console.log("🛑 Server closed");
    process.exit(0);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    console.error("⚠️ Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);
