import cron from 'node-cron';
import {
  DeliveryAttempt,
  MenuDeliveryPort,
  menuDelivery,
} from '../menu-delivery';

export const MENU_DELIVERY_SCHEDULE = '0 6 * * 1-5';
export const MENU_DELIVERY_TIMEZONE = 'Asia/Seoul';

export interface SchedulerTask {
  start: () => void;
  stop: () => void;
}

export interface SchedulerStatus {
  active: boolean;
  schedule: string;
  timezone: string;
  lastScheduledAttempt: DeliveryAttempt | null;
  lastManualAttempt: DeliveryAttempt | null;
}

interface SchedulerControlDependencies {
  menuDelivery: MenuDeliveryPort;
  schedule: (callback: () => Promise<void>) => SchedulerTask;
}

export interface SchedulerControl {
  start: () => boolean;
  stop: () => boolean;
  getStatus: () => SchedulerStatus;
}

export function createSchedulerControl(
  dependencies: SchedulerControlDependencies,
): SchedulerControl {
  let scheduledTask: SchedulerTask | null = null;

  const runScheduledDelivery = async () => {
    const result = await dependencies.menuDelivery.deliver({
      source: 'scheduled',
      format: 'standard',
    });

    if (!result.success) {
      console.error('예약 메뉴 전달에 실패했습니다:', result.attempt.error);
    }
  };

  return {
    start() {
      if (scheduledTask) {
        return false;
      }

      scheduledTask = dependencies.schedule(runScheduledDelivery);
      scheduledTask.start();
      return true;
    },

    stop() {
      if (!scheduledTask) {
        return false;
      }

      scheduledTask.stop();
      scheduledTask = null;
      return true;
    },

    getStatus() {
      return {
        active: scheduledTask !== null,
        schedule: MENU_DELIVERY_SCHEDULE,
        timezone: MENU_DELIVERY_TIMEZONE,
        lastScheduledAttempt:
          dependencies.menuDelivery.getLastAttempt('scheduled'),
        lastManualAttempt: dependencies.menuDelivery.getLastAttempt('manual'),
      };
    },
  };
}

export const schedulerControl = createSchedulerControl({
  menuDelivery,
  schedule: (callback) =>
    cron.schedule(MENU_DELIVERY_SCHEDULE, callback, {
      timezone: MENU_DELIVERY_TIMEZONE,
    }),
});
