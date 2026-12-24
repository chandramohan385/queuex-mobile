import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import type { Order } from '../types';
import { formatMoney } from '../utils/format';
import { Card, StatusBadge } from './ui';

export function OrderCard({ order, showCustomer, children }: {
  order: Order;
  showCustomer?: boolean;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <Card>
      <View style={styles.row}>
        <Text style={[styles.token, { color: theme.text }]}>{order.token_number}</Text>
        <StatusBadge status={order.status} />
      </View>
      {showCustomer ? (
        <Text style={{ color: theme.text }}>
          {order.customer_name} · {order.customer_phone}
        </Text>
      ) : null}
      <View style={styles.row}>
        <Text style={{ color: theme.muted }}>
          {new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
        </Text>
        <Text style={[styles.total, { color: theme.text }]}>{formatMoney(order.total_amount)}</Text>
      </View>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  token: { fontSize: 20, fontWeight: '700' },
  total: { fontSize: 16, fontWeight: '600' },
});
