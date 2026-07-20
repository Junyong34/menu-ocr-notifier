import assert from 'node:assert/strict';
import { PostItem } from '../../types/kakaoApi';
import { createMenuDelivery } from './menuDelivery';

const menuData = {
  media: [{ xlarge_url: 'https://example.com/menu.jpg' }],
} as PostItem;

async function runDeliveryTests() {
  let analysisCalls = 0;
  const sentMessages: unknown[] = [];
  const delivery = createMenuDelivery<unknown>({
    getAndAnalyzeWeeklyMenu: async () => {
      analysisCalls += 1;
      return analysisCalls === 1
        ? { menuData, analysis: '{"weeklyMenu": {}}' }
        : { menuData: null, analysis: null };
    },
    createStandardMessage: () => ({ text: 'standard', attachments: [] }),
    createMarkdownMessage: () => ({ blocks: [] }),
    sendSlackMenuNotification: async (message) => {
      sentMessages.push(message);
      return true;
    },
  });

  const manualResult = await delivery.deliver({
    source: 'manual',
    format: 'standard',
  });
  assert.equal(manualResult.success, true);
  assert.equal(sentMessages.length, 1);
  assert.equal(delivery.getLastAttempt('manual')?.outcome, 'success');

  const scheduledResult = await delivery.deliver({
    source: 'scheduled',
    format: 'standard',
  });
  assert.equal(scheduledResult.success, false);
  assert.equal(scheduledResult.reason, 'menu-not-found');
  assert.equal(delivery.getLastAttempt('scheduled')?.outcome, 'failure');
  assert.equal(delivery.getLastAttempt('manual')?.outcome, 'success');
}

async function runFailureTests() {
  const analysisFailure = createMenuDelivery<unknown>({
    getAndAnalyzeWeeklyMenu: async () => ({ menuData, analysis: null }),
    createStandardMessage: () => ({ text: 'standard', attachments: [] }),
    createMarkdownMessage: () => ({ blocks: [] }),
    sendSlackMenuNotification: async () => true,
  });
  const analysisFailureResult = await analysisFailure.deliver({
    source: 'manual',
    format: 'standard',
  });
  assert.equal(analysisFailureResult.success, false);
  assert.equal(analysisFailureResult.reason, 'analysis-failed');
  assert.equal(
    analysisFailure.getLastAttempt('manual')?.error,
    '메뉴 분석에 실패했습니다.',
  );

  const notificationFailure = createMenuDelivery<unknown>({
    getAndAnalyzeWeeklyMenu: async () => ({
      menuData,
      analysis: '{"weeklyMenu": {}}',
    }),
    createStandardMessage: () => ({ text: 'standard', attachments: [] }),
    createMarkdownMessage: () => ({ blocks: [] }),
    sendSlackMenuNotification: async () => false,
  });
  const notificationFailureResult = await notificationFailure.deliver({
    source: 'manual',
    format: 'standard',
  });
  assert.equal(notificationFailureResult.success, false);
  assert.equal(notificationFailureResult.reason, 'notification-failed');

  const unexpectedFailure = createMenuDelivery<unknown>({
    getAndAnalyzeWeeklyMenu: async () => {
      throw new Error('upstream provider failure');
    },
    createStandardMessage: () => ({ text: 'standard', attachments: [] }),
    createMarkdownMessage: () => ({ blocks: [] }),
    sendSlackMenuNotification: async () => true,
  });
  const unexpectedFailureResult = await unexpectedFailure.deliver({
    source: 'manual',
    format: 'standard',
  });
  assert.equal(unexpectedFailureResult.success, false);
  assert.equal(unexpectedFailureResult.reason, 'unexpected');
  assert.equal(
    unexpectedFailure.getLastAttempt('manual')?.error,
    '메뉴 전달 중 오류가 발생했습니다.',
  );
}

async function runInProgressTest() {
  let resolveAnalysis!: (value: {
    menuData: PostItem;
    analysis: string;
  }) => void;
  const delivery = createMenuDelivery<unknown>({
    getAndAnalyzeWeeklyMenu: () =>
      new Promise<{ menuData: PostItem; analysis: string }>((resolve) => {
        resolveAnalysis = resolve;
      }),
    createStandardMessage: () => ({ text: 'standard', attachments: [] }),
    createMarkdownMessage: () => ({ blocks: [] }),
    sendSlackMenuNotification: async () => true,
  });

  const pendingDelivery = delivery.deliver({
    source: 'scheduled',
    format: 'standard',
  });
  assert.equal(delivery.getLastAttempt('scheduled')?.outcome, 'running');
  assert.equal(delivery.getLastAttempt('scheduled')?.completedAt, undefined);
  resolveAnalysis({ menuData, analysis: '{"weeklyMenu": {}}' });
  await pendingDelivery;
  assert.equal(delivery.getLastAttempt('scheduled')?.outcome, 'success');
}

Promise.all([runDeliveryTests(), runFailureTests(), runInProgressTest()])
  .then(() => console.log('menuDelivery tests passed'))
  .catch((error) => {
    console.error('menuDelivery tests failed:', error);
    process.exitCode = 1;
  });
