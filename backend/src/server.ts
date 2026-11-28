import app from './app';
import { config } from './config';

const server = app.listen(config.port, () => {
  console.log(`=======================================================`);
  console.log(`   StreamSphere Core API Server Running`);
  console.log(`   Port: ${config.port}`);
  console.log(`   Environment: ${config.env}`);
  console.log(`   Health: http://localhost:${config.port}/health`);
  console.log(`   API Docs: http://localhost:${config.port}/api-docs`);
  console.log(`=======================================================`);
});

// Graceful shutdown
const shutdown = () => {
  console.log('Received termination signal. Shutting down gracefully...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export default server;
