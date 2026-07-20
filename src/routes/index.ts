import { Router } from 'express';
import cronRoutes from './cronRoutes';
import menuRoutes from './menuRoutes';
import lottoRoutes from './lotto';

const router = Router();

router.use('/cron', cronRoutes);
router.use('/menu', menuRoutes);
router.use('/lotto', lottoRoutes);

export default router;
