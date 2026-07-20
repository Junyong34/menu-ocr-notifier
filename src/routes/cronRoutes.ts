import express from 'express';
import {
  getCronStatus,
  startCronJob,
  stopCronJob,
} from '../controllers/cronController';

const cronRouter = express.Router();

cronRouter.get('/start', startCronJob);
cronRouter.get('/stop', stopCronJob);
cronRouter.get('/status', getCronStatus);

export default cronRouter;
