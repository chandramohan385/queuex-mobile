import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ServiceRow } from '../components/ServiceRow';
import { Button, Loading, Message } from '../components/ui';
import type { RootParams } from '../navigation/types';
import { useAppDispatch, useAppSelector } from '../store';
import { errorMessage, useGetServicesQuery } from '../store/api';
import { changeQuantity, selectItemCount, selectTotal } from '../store/cartSlice';
import { useTheme } from '../theme/ThemeContext';
import type { Service } from '../types';
import { formatMoney } from '../utils/format';

export function ServicesScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const { data, error, isLoading, isFetching, refetch } = useGetServicesQuery();
  const lines = useAppSelector((state) => state.cart.lines);
  const count = useAppSelector(selectItemCount);
  const total = useAppSelector(selectTotal);

  const onChange = useCallback(
    (service: Service, by: number) => dispatch(changeQuantity({ service, by })),
    [dispatch],
  );

  if (isLoading) return <Loading label="Loading services. The first load can take a minute." />;
  if (error && !data) {
    return (
      <Message
        title="Services could not be loaded"
        detail={errorMessage(error)}
        action={{ title: 'Try again', onPress: refetch, loading: isFetching }}
      />
    );
  }

  return (
    <View style={styles.fill}>
      <FlatList
        data={data}
        keyExtractor={(service) => String(service.id)}
        renderItem={({ item }) => (
          <ServiceRow service={item} quantity={lines[item.id]?.quantity ?? 0} onChange={onChange} />
        )}
        contentContainerStyle={styles.list}
        refreshing={isFetching}
        onRefresh={refetch}
        ListEmptyComponent={<Message title="No services are available right now" />}
      />
      {count > 0 ? (
        <View style={[styles.bar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View>
            <Text style={{ color: theme.muted }}>{count === 1 ? '1 item' : `${count} items`}</Text>
            <Text style={[styles.total, { color: theme.text }]}>{formatMoney(total)}</Text>
          </View>
          <Button title="Continue" onPress={() => navigation.navigate('Checkout')} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
  },
  total: { fontSize: 20, fontWeight: '700' },
});
