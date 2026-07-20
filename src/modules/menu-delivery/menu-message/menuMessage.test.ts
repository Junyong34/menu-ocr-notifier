import assert from 'node:assert/strict';
import dayjs from 'dayjs';
import {
  buildMarkdownSlackMessage,
  buildStandardSlackMessage,
  getTodayMenuFromJson,
} from '.';

const menuText = JSON.stringify({
  weeklyMenu: {
    '2026-07-20 Mon': {
      breakfast: {
        main: ['김치볶음밥'],
        salad: ['그린샐러드'],
      },
      lunch: {
        main_1: ['제육볶음'],
        main_2: ['우동'],
        salad: ['양배추샐러드'],
      },
    },
  },
});

function runMenuMessageTests() {
  const monday = dayjs('2026-07-20T10:00:00+09:00');
  const todayMenu = getTodayMenuFromJson(menuText, monday);

  assert.deepEqual(todayMenu, {
    breakfast: {
      main: ['김치볶음밥'],
      salad: ['그린샐러드'],
    },
    lunch: {
      main_1: ['제육볶음'],
      main_2: ['우동'],
      salad: ['양배추샐러드'],
    },
  });
  assert.equal(getTodayMenuFromJson(menuText, dayjs('2026-07-19')), null);

  const menuWithNullItems = getTodayMenuFromJson(
    JSON.stringify({
      weeklyMenu: {
        '2026-07-20 Mon': {
          breakfast: { main: [null], salad: ['그린샐러드', null] },
          lunch: { main_1: ['제육볶음', null] },
        },
      },
    }),
    monday,
  );
  assert.equal(menuWithNullItems?.breakfast.main?.[0], null);
  assert.doesNotThrow(() =>
    buildStandardSlackMessage(
      menuWithNullItems,
      'https://example.com/menu.jpg',
      monday,
    ),
  );

  const standardMessage = buildStandardSlackMessage(
    todayMenu,
    'https://example.com/menu.jpg',
    monday,
  );
  assert.equal(standardMessage.attachments[1].title, '📝 조식 메뉴');
  assert.equal(standardMessage.attachments[2].title, '📝 중식 메뉴');
  assert.equal(standardMessage.attachments[2].fields?.[0].value, '- 제육볶음');

  const markdownMessage = buildMarkdownSlackMessage(
    todayMenu,
    'https://example.com/menu.jpg',
    monday,
  );
  assert.equal(markdownMessage.blocks[0].type, 'header');
  assert.ok(
    markdownMessage.blocks.some(
      (block) => block.text?.text === '*🍽️ 중식 메뉴*',
    ),
  );
  assert.equal(markdownMessage.blocks.at(-1)?.type, 'actions');
}

try {
  runMenuMessageTests();
  console.log('menuMessage tests passed');
} catch (error) {
  console.error('menuMessage tests failed:', error);
  process.exitCode = 1;
}
