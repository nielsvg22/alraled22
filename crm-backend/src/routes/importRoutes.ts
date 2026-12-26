import { Router } from 'express';
import { importWordpress, scrapeSpecs, importText } from '../controllers/importController';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware';

const router = Router();
// Deze routes overschrijven teksten en producten: alleen voor ingelogde beheerders
router.use(authMiddleware, adminMiddleware);

router.post('/wordpress', importWordpress);
router.post('/scrape-specs', scrapeSpecs);
router.post('/text', importText);

export default router;
