import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes from './routes/auth.routes';
import generationsRoutes from './routes/generations.routes';

export const createApp = (): Application => {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded files with cache headers
  app.use(
    '/uploads',
    express.static(path.join(__dirname, '../uploads'), {
      maxAge: '1y', // Cache for 1 year
      etag: true,
      lastModified: true,
      setHeaders: (res: Response) => {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );

  // Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Routes
  app.use('/auth', authRoutes);
  app.use('/generations', generationsRoutes);

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found', message: 'Route not found' });
  });

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);

    if (err.message.includes('File too large')) {
      res.status(413).json({ error: 'Payload too large', message: 'File size exceeds 10MB limit' });
      return;
    }

    if (err.message.includes('Invalid file type')) {
      res.status(400).json({ error: 'Validation failed', message: err.message });
      return;
    }

    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
};
