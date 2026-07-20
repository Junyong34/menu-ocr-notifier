export type MenuItems = Array<string | null> | null;

export interface TodayMenu {
  breakfast: {
    main: MenuItems;
    salad: MenuItems;
  };
  lunch: {
    main_1: MenuItems;
    main_2: MenuItems;
    salad: MenuItems;
  };
}

export interface SlackMenuItem {
  title: string;
  value: string;
  short: boolean;
}

export interface SlackMenuMessageType1 {
  text: string;
  attachments: Array<{
    color?: string;
    pretext?: string;
    title?: string;
    title_link?: string;
    text?: string;
    fields?: SlackMenuItem[];
    footer?: string;
    footer_icon?: string;
    type?: string;
    url?: string;
    action_id?: string;
    ts?: string;
    buttonText?: {
      type: string;
      text: string;
    };
    actions?: Array<{
      type: string;
      text: string;
      url: string;
    }>;
  }>;
}

export interface SlackMenuMessageType2 {
  blocks: Array<{
    type: string;
    text?: {
      type: string;
      text: string;
    };
    elements?: Array<{
      type: string;
      text?: {
        type: string;
        text: string;
      };
      url?: string;
      action_id?: string;
    }>;
  }>;
}

export type SlackMenuMessage = SlackMenuMessageType1 | SlackMenuMessageType2;
