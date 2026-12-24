import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { MyOrdersScreen } from '../screens/MyOrdersScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { StaffScreen } from '../screens/StaffScreen';
import { TicketScreen } from '../screens/TicketScreen';
import { useTheme } from '../theme/ThemeContext';
import type { RootParams, TabParams } from './types';

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabParams>();

const ICONS = {
  Services: 'print-outline',
  MyOrders: 'receipt-outline',
  Staff: 'person-circle-outline',
} as const;

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // The default bar height clips the labels in browsers.
        tabBarStyle: Platform.OS === 'web' ? { height: 60 } : undefined,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Services" component={ServicesScreen} options={{ title: 'New order' }} />
      <Tab.Screen name="MyOrders" component={MyOrdersScreen} options={{ title: 'My orders' }} />
      <Tab.Screen name="Staff" component={StaffScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const theme = useTheme();
  const navigationTheme = useMemo(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.primary,
        background: theme.background,
        card: theme.surface,
        text: theme.text,
        border: theme.border,
      },
    };
  }, [theme]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Your details' }} />
        <Stack.Screen
          name="Ticket"
          component={TicketScreen}
          options={({ route }) => ({ title: route.params.token })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
