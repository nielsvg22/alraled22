import { Router } from 'express';
import { fetchContent, saveContent } from '../controllers/contentController';
import { authMiddleware, adminMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/:key', optionalAuthMiddleware, fetchContent);
router.put('/:key', authMiddleware, adminMiddleware, saveContent);

export default router;
