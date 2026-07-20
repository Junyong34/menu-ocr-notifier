import dayjs from 'dayjs';
import { formatDate, formatMenuItems, hasMenuItems } from './formatters';
import { SlackMenuMessageType1, TodayMenu } from './types';

const geminiLogo =
  'https://registry.npmmirror.com/@lobehub/icons-static-png/1.41.0/files/light/gemini-color.png';

function addFooter(message: SlackMenuMessageType1, now: dayjs.Dayjs): void {
  const lastAttachment = message.attachments.at(-1);
  if (!lastAttachment) return;

  lastAttachment.footer = 'Powered by Gemini';
  lastAttachment.footer_icon = geminiLogo;
  lastAttachment.ts = now.unix().toString();
}

export function buildStandardSlackMessage(
  todayMenu: TodayMenu | null,
  imageUrl: string,
  now: dayjs.Dayjs = dayjs(),
): SlackMenuMessageType1 {
  const message: SlackMenuMessageType1 = {
    text: '오늘 뭐 먹지? 🤤',
    attachments: [
      {
        color: '#ffffff',
        pretext: `📩 ${formatDate(now)}오늘의 메뉴가 도착했습니다.`,
      },
    ],
  };

  if (!todayMenu) {
    message.attachments.push({
      color: '#ff6b6b',
      text: '오늘은 주말이거나 메뉴 정보가 없습니다. 😅',
    });
    addFooter(message, now);
    return message;
  }

  message.attachments.push({
    color: '#8e44ad',
    title: '📝 조식 메뉴',
    fields: [
      {
        title: '오늘의 집밥 🍚',
        value: formatMenuItems(todayMenu.breakfast.main),
        short: true,
      },
      {
        title: '오늘의 샐러드 🥗',
        value: formatMenuItems(todayMenu.breakfast.salad),
        short: true,
      },
    ],
  });

  const lunchFields = [
    {
      title: '오늘의 집밥 🍚',
      value: formatMenuItems(todayMenu.lunch.main_1),
      short: true,
    },
    {
      title: '일품요리 🍱',
      value: formatMenuItems(todayMenu.lunch.main_2),
      short: true,
    },
  ];

  if (hasMenuItems(todayMenu.lunch.salad)) {
    lunchFields.push({
      title: '오늘의 샐러드 🥗',
      value: formatMenuItems(todayMenu.lunch.salad),
      short: true,
    });
  }

  message.attachments.push({
    color: '#36a64f',
    title: '📝 중식 메뉴',
    fields: lunchFields,
    actions: [
      {
        type: 'button',
        text: '주간식단표 보러가기',
        url: imageUrl,
      },
    ],
  });
  addFooter(message, now);

  return message;
}
