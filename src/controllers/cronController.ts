import { Request, Response } from 'express';
import { schedulerControl } from '../modules/scheduler/schedulerControl';

export const startCronJob = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (schedulerControl.start()) {
      res.status(200).json({ message: 'cron 스케줄러가 시작되었습니다.' });
    } else {
      res.status(400).json({ message: '이미 cron 스케줄러가 동작 중입니다.' });
    }
  } catch (error) {
    console.error('cron 스케줄러 시작 중 오류가 발생했습니다:', error);
    res
      .status(500)
      .json({ message: 'cron 스케줄러 시작 중 오류가 발생했습니다.' });
  }
};

export const stopCronJob = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (schedulerControl.stop()) {
      res.status(200).json({ message: 'cron 스케줄러가 멈추었습니다.' });
    } else {
      res
        .status(400)
        .json({ message: 'cron 스케줄러가 동작하지 않고 있습니다.' });
    }
  } catch (error) {
    console.error('cron 스케줄러 중지 중 오류가 발생했습니다:', error);
    res
      .status(500)
      .json({ message: 'cron 스케줄러 중지 중 오류가 발생했습니다.' });
  }
};

export const getCronStatus = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: schedulerControl.getStatus(),
  });
};
