import axios from 'axios';
import { SlackMenuMessage } from './menuParserService';

export class NotificationService {
  private slackWebhookUrl: string | undefined;

  constructor() {
    this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
  }

  /**
   * Slack으로 메뉴 알림을 전송합니다.
   * @param menuMessage 메뉴 메시지 객체
   */
  async sendSlackMenuNotification(
    menuMessage: SlackMenuMessage,
  ): Promise<boolean> {
    if (!this.slackWebhookUrl) {
      console.error('Slack Webhook URL이 설정되지 않았습니다.');
      return false;
    }

    try {
      console.log(
        'Slack으로 전송할 메시지:',
        JSON.stringify(menuMessage, null, 2),
      );
      const response = await axios.post(this.slackWebhookUrl, menuMessage);
      console.log('Slack 응답:', response.status, response.statusText);
      console.log('메뉴가 Slack으로 성공적으로 전송되었습니다.');
      return true;
    } catch (error) {
      console.error('Slack 메뉴 알림 전송 오류:', error);
      if (axios.isAxiosError(error) && error.response) {
        console.error('응답 데이터:', error.response.data);
      }
      return false;
    }
  }
}
