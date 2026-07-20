import assert from 'node:assert/strict';
import {
  MENU_DELIVERY_SCHEDULE,
  MENU_DELIVERY_TIMEZONE,
  SchedulerTask,
  createSchedulerControl,
} from './schedulerControl';
import {
  DeliveryAttempt,
  MenuDeliveryPort,
  MenuDeliveryResult,
} from '../menu-delivery';
import { PostItem } from '../../types/kakaoApi';

const attempts: Partial<Record<'manual' | 'scheduled', DeliveryAttempt>> = {
  manual: {
    source: 'manual',
    startedAt: '2026-07-20T00:00:00.000Z',
    completedAt: '2026-07-20T00:00:01.000Z',
    outcome: 'success',
  },
};

const menuDelivery: MenuDeliveryPort = {
  async deliver({ source }): Promise<MenuDeliveryResult> {
    const attempt: DeliveryAttempt = {
      source,
      startedAt: '2026-07-20T01:00:00.000Z',
      completedAt: '2026-07-20T01:00:01.000Z',
      outcome: 'success',
    };
    attempts[source] = attempt;

    return {
      success: true,
      attempt,
      data: {
        menuData: { media: [] } as unknown as PostItem,
        analysis: '{}',
        format: 'standard',
      },
    };
  },
  getLastAttempt(source) {
    return attempts[source] ?? null;
  },
};

async function runTests() {
  let callback: (() => Promise<void>) | undefined;
  let started = 0;
  let stopped = 0;
  const task: SchedulerTask = {
    start: () => {
      started += 1;
    },
    stop: () => {
      stopped += 1;
    },
  };
  const scheduler = createSchedulerControl({
    menuDelivery,
    schedule: (nextCallback) => {
      callback = nextCallback;
      return task;
    },
  });

  assert.deepEqual(scheduler.getStatus(), {
    active: false,
    schedule: MENU_DELIVERY_SCHEDULE,
    timezone: MENU_DELIVERY_TIMEZONE,
    lastScheduledAttempt: null,
    lastManualAttempt: attempts.manual,
  });

  assert.equal(scheduler.start(), true);
  assert.equal(scheduler.start(), false);
  assert.equal(started, 1);
  assert.ok(callback);
  await callback();

  const activeStatus = scheduler.getStatus();
  assert.equal(activeStatus.active, true);
  assert.equal(activeStatus.lastScheduledAttempt?.source, 'scheduled');
  assert.equal(activeStatus.lastManualAttempt?.source, 'manual');

  assert.equal(scheduler.stop(), true);
  assert.equal(scheduler.stop(), false);
  assert.equal(stopped, 1);
}

runTests()
  .then(() => console.log('schedulerControl tests passed'))
  .catch((error) => {
    console.error('schedulerControl tests failed:', error);
    process.exitCode = 1;
  });
