import { Router } from 'express';
import { createGeneration, getGenerations } from '../controllers/generations.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/', authenticate, upload.single('image'), createGeneration);
router.get('/', authenticate, getGenerations);

export default router;
