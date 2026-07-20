import assert from 'node:assert/strict';
import http from 'node:http';
import { AddressInfo } from 'node:net';
import { NotificationService } from './notificationService';

async function listen(server: http.Server): Promise<AddressInfo> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve(server.address() as AddressInfo);
    });
  });
}

async function close(server: http.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function runNotificationServiceTests() {
  const previousWebhookUrl = process.env.SLACK_WEBHOOK_URL;
  delete process.env.SLACK_WEBHOOK_URL;

  const notificationService = new NotificationService();
  let receivedRequest = false;
  const server = http.createServer((request, response) => {
    receivedRequest = request.method === 'POST' && request.url === '/slack';
    response.writeHead(200);
    response.end();
  });

  try {
    const address = await listen(server);
    process.env.SLACK_WEBHOOK_URL = `http://127.0.0.1:${address.port}/slack`;

    const sent = await notificationService.sendSlackMenuNotification({
      text: '테스트 메뉴',
      attachments: [],
    });

    assert.equal(sent, true);
    assert.equal(receivedRequest, true);
  } finally {
    await close(server);
    if (previousWebhookUrl === undefined) {
      delete process.env.SLACK_WEBHOOK_URL;
    } else {
      process.env.SLACK_WEBHOOK_URL = previousWebhookUrl;
    }
  }
}

runNotificationServiceTests()
  .then(() => console.log('notificationService tests passed'))
  .catch((error) => {
    console.error('notificationService tests failed:', error);
    process.exitCode = 1;
  });
