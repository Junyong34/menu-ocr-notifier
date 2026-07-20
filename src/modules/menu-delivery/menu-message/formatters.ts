import dayjs from 'dayjs';
import { MenuItems } from './types';

export function formatDate(date: dayjs.Dayjs): string {
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  return `${date.year()}년 ${date.month() + 1}월 ${date.date()}일 (${dayNames[date.day()]}) `;
}

export function hasMenuItems(menuItems: MenuItems): menuItems is string[] {
  return Boolean(
    menuItems?.some(
      (item): item is string =>
        item !== null && item.trim().length > 0 && item !== 'null',
    ),
  );
}

export function formatMenuItems(menuItems: MenuItems): string {
  if (!hasMenuItems(menuItems)) return '정보가 없습니다.';

  return menuItems
    .filter(
      (item): item is string =>
        item !== null && item.trim().length > 0 && item !== 'null',
    )
    .map((item) => `- ${item.trim()}`)
    .join('\n');
}

export function formatMarkdownMenuItems(menuItems: MenuItems): string {
  if (!hasMenuItems(menuItems)) return '';

  return menuItems
    .filter(
      (item): item is string =>
        item !== null && item.trim().length > 0 && item !== 'null',
    )
    .map((item) => `• ${item.trim()}`)
    .join('\n');
}
