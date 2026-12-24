import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { OrderCard } from '../components/OrderCard';
import { Loading, Message } from '../components/ui';
import type { RootParams } from '../navigation/types';
import { useAppSelector } from '../store';
import { errorMessage, useGetMyOrdersQuery } from '../store/api';

export function MyOrdersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const phone = useAppSelector((state) => state.session.customer?.phone);
  const { data, error, isLoading, isFetching, refetch } = useGetMyOrdersQuery(phone ?? '', {
    skip: !phone,
  });

  if (!phone) {
    return (
      <Message
        title="No orders yet"
        detail="Orders you place on this phone appear here for 30 days."
        action={{
          title: 'Start an order',
          onPress: () => navigation.navigate('Tabs', { screen: 'Services' }),
        }}
      />
    );
  }
  if (isLoading) return <Loading label="Loading your orders" />;
  if (error && !data) {
    return (
      <Message
        title="Your orders could not be loaded"
        detail={errorMessage(error)}
        action={{ title: 'Try again', onPress: refetch, loading: isFetching }}
      />
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(order) => String(order.id)}
      contentContainerStyle={styles.list}
      refreshing={isFetching}
      onRefresh={refetch}
      ListEmptyComponent={<Message title="No orders in the last 30 days" />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open order ${item.token_number}`}
          onPress={() => navigation.navigate('Ticket', { token: item.token_number })}
        >
          <OrderCard order={item} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({ list: { padding: 16, gap: 12, flexGrow: 1 } });
