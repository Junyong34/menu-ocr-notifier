import { getAndAnalyzeWeeklyMenu } from '../../services/imageService';
import {
  parseMenuTextToMarkdownSlackFormat,
  parseMenuTextToSlackFormat,
  SlackMenuMessage,
} from '../../services/menuParserService';
import { NotificationService } from '../../services/notificationService';
import { createMenuDelivery } from './menuDelivery';

export * from './menuDelivery';

const notificationService = new NotificationService();

export const menuDelivery = createMenuDelivery<SlackMenuMessage>({
  getAndAnalyzeWeeklyMenu,
  createStandardMessage: parseMenuTextToSlackFormat,
  createMarkdownMessage: parseMenuTextToMarkdownSlackFormat,
  sendSlackMenuNotification: (message) =>
    notificationService.sendSlackMenuNotification(message),
});
