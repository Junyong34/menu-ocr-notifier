import dayjs from 'dayjs';
import { buildMarkdownSlackMessage } from './markdownSlackMessage';
import { getTodayMenuFromJson } from './menuData';
import { buildStandardSlackMessage } from './standardSlackMessage';

export * from './formatters';
export { buildMarkdownSlackMessage } from './markdownSlackMessage';
export { getTodayMenuFromJson } from './menuData';
export { buildStandardSlackMessage } from './standardSlackMessage';
export type * from './types';

export function parseMenuTextToSlackFormat(menuText: string, imageUrl: string) {
  const now = dayjs();
  return buildStandardSlackMessage(
    getTodayMenuFromJson(menuText, now),
    imageUrl,
    now,
  );
}

export function parseMenuTextToMarkdownSlackFormat(
  menuText: string,
  imageUrl: string,
) {
  const now = dayjs();
  return buildMarkdownSlackMessage(
    getTodayMenuFromJson(menuText, now),
    imageUrl,
    now,
  );
}
