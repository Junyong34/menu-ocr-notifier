import dayjs from 'dayjs';
import { TodayMenu } from './types';

interface WeeklyMenuData {
  weeklyMenu: Record<
    string,
    {
      breakfast?: Partial<TodayMenu['breakfast']>;
      lunch?: Partial<TodayMenu['lunch']>;
    }
  >;
}

const weekdayNames = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export function getTodayMenuFromJson(
  jsonText: string,
  date: dayjs.Dayjs = dayjs(),
): TodayMenu | null {
  try {
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const menuData = JSON.parse(jsonMatch[0]) as WeeklyMenuData;
    const dayOfWeek = date.day();

    if (dayOfWeek === 0 || dayOfWeek === 6) return null;

    const targetDay = weekdayNames[dayOfWeek];
    const dayMenu = Object.entries(menuData.weeklyMenu).find(([key]) =>
      key.includes(targetDay),
    )?.[1];

    if (!dayMenu) return null;

    return {
      breakfast: {
        main: dayMenu.breakfast?.main ?? null,
        salad: dayMenu.breakfast?.salad ?? null,
      },
      lunch: {
        main_1: dayMenu.lunch?.main_1 ?? null,
        main_2: dayMenu.lunch?.main_2 ?? null,
        salad: dayMenu.lunch?.salad ?? null,
      },
    };
  } catch (error) {
    console.error('메뉴 JSON 파싱 중 오류 발생:', error);
    return null;
  }
}
