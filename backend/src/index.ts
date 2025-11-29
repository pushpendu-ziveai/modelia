import dotenv from 'dotenv';
import { createApp } from './app';
import { getDatabase, closeDatabase } from './database/connection';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;

const startServer = async (): Promise<void> => {
  try {
    // Initialize database
    await getDatabase();
    console.error('Database initialized successfully');

    // Create and start Express app
    const app = createApp();

    const server = app.listen(PORT, () => {
      console.error(`Server is running on port ${PORT}`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      console.error(`\nReceived ${signal}, closing server gracefully...`);

      server.close(async () => {
        console.error('HTTP server closed');

        try {
          await closeDatabase();
          console.error('Database connection closed');
          process.exit(0);
        } catch (error) {
          console.error('Error closing database:', error);
          process.exit(1);
        }
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('Forcing shutdown...');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
