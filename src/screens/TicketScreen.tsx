import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Loading, Message, StatusBadge } from '../components/ui';
import { useOrderStream } from '../hooks/useOrderStream';
import type { RootParams } from '../navigation/types';
import { errorMessage, useGetOrderQuery } from '../store/api';
import { useTheme } from '../theme/ThemeContext';
import type { OrderStatus } from '../types';
import { formatMoney, STATUS_LABEL } from '../utils/format';

const STEPS: OrderStatus[] = ['QUEUED', 'PROCESSING', 'READY', 'COMPLETED'];

export function TicketScreen({ route }: NativeStackScreenProps<RootParams, 'Ticket'>) {
  const { token } = route.params;
  const theme = useTheme();
  const { data: order, error, isFetching, refetch } = useGetOrderQuery(token, {
    refetchOnMountOrArgChange: true,
  });
  const finished = order?.status === 'COMPLETED' || order?.status === 'CANCELLED';
  useOrderStream(token, !!order && !finished);

  if (!order) {
    return error ? (
      <Message
        title="This order could not be loaded"
        detail={errorMessage(error)}
        action={{ title: 'Try again', onPress: refetch, loading: isFetching }}
      />
    ) : (
      <Loading label="Loading your ticket" />
    );
  }

  const reached = STEPS.indexOf(order.status);
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isFetching} onRefresh={() => void refetch()} />}
    >
      <Card>
        <View style={styles.center}>
          <Text style={{ color: theme.muted }}>Show this at the counter</Text>
          <Text style={[styles.token, { color: theme.text }]}>{order.token_number}</Text>
          <StatusBadge status={order.status} />
        </View>
      </Card>

      {order.status === 'CANCELLED' ? null : (
        <Card>
          {STEPS.map((step, index) => {
            const done = index <= reached;
            return (
              <View key={step} style={styles.step}>
                <View
                  style={[
                    styles.dot,
                    {
                      borderColor: done ? theme.status[order.status] : theme.border,
                      backgroundColor: done ? theme.status[order.status] : 'transparent',
                    },
                  ]}
                />
                <Text
                  style={{ color: done ? theme.text : theme.muted, fontWeight: index === reached ? '700' : '400' }}
                >
                  {STATUS_LABEL[step]}
                </Text>
              </View>
            );
          })}
        </Card>
      )}

      <Card>
        {order.items?.map((item) => (
          <View key={item.id ?? item.service_id} style={styles.row}>
            <Text style={[styles.shrink, { color: theme.text }]}>
              {item.quantity} × {item.service_name ?? item.name}
            </Text>
            <Text style={{ color: theme.text }}>{formatMoney(item.subtotal)}</Text>
          </View>
        ))}
        <View style={styles.row}>
          <Text style={[styles.total, { color: theme.text }]}>Pay at the counter</Text>
          <Text style={[styles.total, { color: theme.text }]}>{formatMoney(order.total_amount)}</Text>
        </View>
      </Card>

      {order.files?.length ? (
        <Card>
          <Text style={[styles.total, { color: theme.text }]}>Files</Text>
          {order.files.map((file) => (
            <Text key={file.id ?? file.file_name} style={{ color: theme.muted }}>
              {file.file_name}
            </Text>
          ))}
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  center: { alignItems: 'center', gap: 10 },
  token: { fontSize: 48, fontWeight: '800' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 32 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  shrink: { flexShrink: 1 },
  total: { fontSize: 16, fontWeight: '700' },
});
