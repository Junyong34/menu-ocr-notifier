import dayjs from 'dayjs';
import {
  formatDate,
  formatMarkdownMenuItems,
  hasMenuItems,
} from './formatters';
import { MenuItems, SlackMenuMessageType2, TodayMenu } from './types';

function formatMealSection(
  sections: Array<{ title: string; items: MenuItems }>,
): string {
  return sections
    .filter((section) => hasMenuItems(section.items))
    .map(
      (section) =>
        `*${section.title}*\n${formatMarkdownMenuItems(section.items)}`,
    )
    .join('\n\n');
}

export function buildMarkdownSlackMessage(
  todayMenu: TodayMenu | null,
  imageUrl: string,
  now: dayjs.Dayjs = dayjs(),
): SlackMenuMessageType2 {
  const blocks: SlackMenuMessageType2['blocks'] = [
    {
      type: 'header',
      text: { type: 'plain_text', text: '오늘 뭐 먹지? 🤤' },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*📩 ${formatDate(now)}오늘의 메뉴가 도착했습니다.*`,
      },
    },
    { type: 'divider' },
  ];

  if (todayMenu) {
    const breakfastText = formatMealSection([
      { title: '🍚 오늘의 집밥', items: todayMenu.breakfast.main },
      { title: '🥗 오늘의 샐러드', items: todayMenu.breakfast.salad },
    ]);
    const lunchText = formatMealSection([
      { title: '🍚 오늘의 집밥', items: todayMenu.lunch.main_1 },
      { title: '🍱 일품요리', items: todayMenu.lunch.main_2 },
      { title: '🥗 오늘의 샐러드', items: todayMenu.lunch.salad },
    ]);

    blocks.push(
      {
        type: 'section',
        text: { type: 'mrkdwn', text: '*🌅 조식 메뉴*' },
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: breakfastText || '정보가 없습니다.' },
      },
      { type: 'divider' },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: '*🍽️ 중식 메뉴*' },
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: lunchText || '정보가 없습니다.' },
      },
    );
  } else {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '오늘은 주말이거나 메뉴 정보가 없습니다. 😅',
      },
    });
  }

  blocks.push(
    { type: 'divider' },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: '주간식단표 보러가기' },
          url: imageUrl,
          action_id: 'button-action',
        },
      ],
    },
  );

  return { blocks };
}
