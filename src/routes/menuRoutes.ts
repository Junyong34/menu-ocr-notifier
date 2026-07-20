import express from 'express';
import {
  getWeeklyMenu,
  sendMarkdownMenuToSlack,
  sendMenuToSlack,
} from '../controllers/menuController';

const menuRoutes = express.Router();

menuRoutes.get('/weekly-menu', getWeeklyMenu);
menuRoutes.get('/send-menu-to-slack', sendMenuToSlack);
menuRoutes.get('/send-markdown-menu-to-slack', sendMarkdownMenuToSlack);

export default menuRoutes;
