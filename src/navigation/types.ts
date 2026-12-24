import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParams = {
  Services: undefined;
  MyOrders: undefined;
  Staff: undefined;
};

export type RootParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Checkout: undefined;
  Ticket: { token: string };
};
