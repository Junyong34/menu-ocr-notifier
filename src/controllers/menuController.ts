import { Request, Response } from 'express';
import { getAndAnalyzeWeeklyMenu } from '../services/imageService';
import { DeliveryFormat, menuDelivery } from '../modules/menu-delivery';

export const getWeeklyMenu = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { menuData, analysis } = await getAndAnalyzeWeeklyMenu();

    if (!menuData) {
      res.status(404).json({
        success: false,
        message: '주간 메뉴를 찾을 수 없습니다.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        menuInfo: menuData,
        analysis: analysis,
      },
    });
  } catch (error) {
    console.error('주간 메뉴를 가져오는 중 오류가 발생했습니다:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.',
    });
  }
};

async function sendMenuToSlackWithFormat(
  res: Response,
  format: DeliveryFormat,
): Promise<void> {
  try {
    const result = await menuDelivery.deliver({ source: 'manual', format });

    if (!result.success) {
      const status = result.reason === 'menu-not-found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: result.attempt.error,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: '메뉴가 Slack으로 성공적으로 전송되었습니다.',
      data: {
        menuInfo: result.data.menuData,
        analysis: result.data.analysis,
        format: result.data.format,
      },
    });
  } catch (error) {
    console.error('메뉴를 Slack으로 전송하는 중 오류가 발생했습니다:', error);
    res.status(500).json({
      success: false,
      message: '서버 오류가 발생했습니다.',
    });
  }
}

export const sendMenuToSlack = async (
  req: Request,
  res: Response,
): Promise<void> =>
  sendMenuToSlackWithFormat(
    res,
    req.query.format === 'markdown' ? 'markdown' : 'standard',
  );

export const sendMarkdownMenuToSlack = async (
  _req: Request,
  res: Response,
): Promise<void> => sendMenuToSlackWithFormat(res, 'markdown');
