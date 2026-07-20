import { PostItem } from '../../types/kakaoApi';

export type DeliverySource = 'manual' | 'scheduled';
export type DeliveryFormat = 'standard' | 'markdown';
export type DeliveryFailureReason =
  | 'menu-not-found'
  | 'analysis-failed'
  | 'notification-failed'
  | 'unexpected';

export interface DeliveryAttempt {
  source: DeliverySource;
  startedAt: string;
  completedAt?: string;
  outcome: 'running' | 'success' | 'failure';
  error?: string;
}

interface MenuAnalysisResult {
  menuData: PostItem | null;
  analysis: string | null;
}

export interface MenuDeliveryDependencies<Message> {
  getAndAnalyzeWeeklyMenu: () => Promise<MenuAnalysisResult>;
  createStandardMessage: (analysis: string, imageUrl: string) => Message;
  createMarkdownMessage: (analysis: string, imageUrl: string) => Message;
  sendSlackMenuNotification: (message: Message) => Promise<boolean>;
  now?: () => Date;
}

interface SuccessfulDelivery {
  success: true;
  attempt: DeliveryAttempt;
  data: {
    menuData: PostItem;
    analysis: string;
    format: DeliveryFormat;
  };
}

interface FailedDelivery {
  success: false;
  attempt: DeliveryAttempt;
  reason: DeliveryFailureReason;
}

export type MenuDeliveryResult = SuccessfulDelivery | FailedDelivery;

export interface MenuDeliveryPort {
  deliver: (request: {
    source: DeliverySource;
    format: DeliveryFormat;
  }) => Promise<MenuDeliveryResult>;
  getLastAttempt: (source: DeliverySource) => DeliveryAttempt | null;
}

const failureMessages: Record<DeliveryFailureReason, string> = {
  'menu-not-found': '주간 메뉴를 찾을 수 없습니다.',
  'analysis-failed': '메뉴 분석에 실패했습니다.',
  'notification-failed': 'Slack으로 메뉴 전송에 실패했습니다.',
  unexpected: '메뉴 전달 중 오류가 발생했습니다.',
};

export function createMenuDelivery<Message>(
  dependencies: MenuDeliveryDependencies<Message>,
): MenuDeliveryPort {
  const lastAttempts: Partial<Record<DeliverySource, DeliveryAttempt>> = {};
  const now = dependencies.now ?? (() => new Date());

  const startAttempt = (source: DeliverySource) => {
    const attempt: DeliveryAttempt = {
      source,
      startedAt: now().toISOString(),
      outcome: 'running',
    };
    lastAttempts[source] = attempt;
    return attempt;
  };

  const completeAttempt = (
    attempt: DeliveryAttempt,
    outcome: Exclude<DeliveryAttempt['outcome'], 'running'>,
    reason?: DeliveryFailureReason,
  ) => {
    const completedAttempt: DeliveryAttempt = {
      ...attempt,
      completedAt: now().toISOString(),
      outcome,
      ...(reason ? { error: failureMessages[reason] } : {}),
    };
    lastAttempts[attempt.source] = completedAttempt;
    return completedAttempt;
  };

  const fail = (
    attempt: DeliveryAttempt,
    reason: DeliveryFailureReason,
  ): FailedDelivery => ({
    success: false,
    attempt: completeAttempt(attempt, 'failure', reason),
    reason,
  });

  return {
    async deliver({ source, format }) {
      const attempt = startAttempt(source);

      try {
        const { menuData, analysis } =
          await dependencies.getAndAnalyzeWeeklyMenu();

        if (!menuData || menuData.media.length === 0) {
          return fail(attempt, 'menu-not-found');
        }

        if (!analysis) {
          return fail(attempt, 'analysis-failed');
        }

        const imageUrl = menuData.media[0].xlarge_url;
        const message =
          format === 'markdown'
            ? dependencies.createMarkdownMessage(analysis, imageUrl)
            : dependencies.createStandardMessage(analysis, imageUrl);
        const sent = await dependencies.sendSlackMenuNotification(message);

        if (!sent) {
          return fail(attempt, 'notification-failed');
        }

        return {
          success: true,
          attempt: completeAttempt(attempt, 'success'),
          data: { menuData, analysis, format },
        };
      } catch (error) {
        console.error('메뉴 전달 중 오류가 발생했습니다:', error);
        return fail(attempt, 'unexpected');
      }
    },

    getLastAttempt(source) {
      return lastAttempts[source] ?? null;
    },
  };
}
