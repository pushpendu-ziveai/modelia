import { Response } from 'express';
import { generationSchema } from '../validators/schemas';
import { getDatabase } from '../database/connection';
import { Generation, CreateGenerationInput } from '../database/models';
import { AuthRequest } from '../middleware/auth';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Simulate model overload (20% chance)
const shouldSimulateOverload = (): boolean => {
  return Math.random() < 0.2;
};

// Simulate processing delay
const simulateProcessing = (): Promise<void> => {
  const delay = 1000 + Math.random() * 1000; // 1-2 seconds
  return new Promise((resolve) => setTimeout(resolve, delay));
};

// Resize and optimize image
const processImage = async (inputPath: string): Promise<string> => {
  const outputFilename = `processed-${path.basename(inputPath)}`;
  const outputPath = path.join(UPLOAD_DIR, outputFilename);

  await sharp(inputPath)
    .resize(1920, 1920, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 85 })
    .toFile(outputPath);

  return outputFilename;
};

export const createGeneration = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Check if user is authenticated
    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized', message: 'User not authenticated' });
      return;
    }

    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({ error: 'Validation failed', message: 'Image file is required' });
      return;
    }

    // Validate request body
    const validationResult = generationSchema.safeParse(req.body);
    if (!validationResult.success) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      res.status(400).json({
        error: 'Validation failed',
        details: validationResult.error.errors,
      });
      return;
    }

    const { prompt, style } = validationResult.data;

    // Simulate processing delay
    await simulateProcessing();

    // Simulate model overload (20% chance)
    if (shouldSimulateOverload()) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      res.status(503).json({
        error: 'Service Unavailable',
        message: 'Model overloaded',
      });
      return;
    }

    // Process image (resize and optimize)
    const processedImageName = await processImage(req.file.path);

    // Save to database
    const db = await getDatabase();
    const generationData: CreateGenerationInput = {
      user_id: req.userId,
      prompt,
      style,
      image_url: `/uploads/${processedImageName}`,
      original_image_url: `/uploads/${req.file.filename}`,
      status: 'completed',
    };

    const result = await db.run(
      `INSERT INTO generations (user_id, prompt, style, image_url, original_image_url, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        generationData.user_id,
        generationData.prompt,
        generationData.style,
        generationData.image_url,
        generationData.original_image_url,
        generationData.status,
      ]
    );

    const generation = await db.get<Generation>('SELECT * FROM generations WHERE id = ?', [
      result.lastID,
    ]);

    res.status(201).json({
      id: generation!.id,
      imageUrl: generation!.image_url,
      originalImageUrl: generation!.original_image_url,
      prompt: generation!.prompt,
      style: generation!.style,
      status: generation!.status,
      createdAt: generation!.created_at,
    });
  } catch (error) {
    console.error('Generation error:', error);

    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getGenerations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized', message: 'User not authenticated' });
      return;
    }

    const limit = parseInt(req.query.limit as string, 10) || 5;

    const db = await getDatabase();
    const generations = await db.all<Generation>(
      `SELECT * FROM generations 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [req.userId, limit]
    );

    const formattedGenerations = generations.map((gen) => ({
      id: gen.id,
      imageUrl: gen.image_url,
      originalImageUrl: gen.original_image_url,
      prompt: gen.prompt,
      style: gen.style,
      status: gen.status,
      createdAt: gen.created_at,
    }));

    res.status(200).json(formattedGenerations);
  } catch (error) {
    console.error('Get generations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
