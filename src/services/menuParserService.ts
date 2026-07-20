/**
 * @deprecated 메뉴 메시지 조립 로직은 menu-delivery 모듈에서 관리합니다.
 * 기존 호출부 호환을 위해 공개 API를 재수출합니다.
 */
export {
  formatDate,
  parseMenuTextToMarkdownSlackFormat,
  parseMenuTextToSlackFormat,
} from '../modules/menu-delivery/menu-message';
export type {
  SlackMenuMessage,
  SlackMenuMessageType1,
  SlackMenuMessageType2,
} from '../modules/menu-delivery/menu-message';
