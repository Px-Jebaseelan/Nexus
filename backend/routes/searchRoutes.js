import express from 'express';
import { globalSearch } from '../controllers/searchController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Ensure all search requests are authenticated

router.get('/', globalSearch);

export default router;
