import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { OrderCard } from '../components/OrderCard';
import { Button, Field, Loading, Message } from '../components/ui';
import { useQueueStream } from '../hooks/useOrderStream';
import { useAppDispatch, useAppSelector } from '../store';
import {
  api,
  errorMessage,
  useGetQueueQuery,
  useLoginMutation,
  useUpdateStatusMutation,
} from '../store/api';
import { staffSignedIn, staffSignedOut } from '../store/sessionSlice';
import { useTheme } from '../theme/ThemeContext';
import type { Order } from '../types';
import { NEXT_STATUS, STATUS_LABEL } from '../utils/format';
import { clearStaff, saveStaff } from '../utils/storage';

export function StaffScreen() {
  const staff = useAppSelector((state) => state.session.staff);
  return staff ? <Queue name={staff.user.name} /> : <Login />;
}

function Login() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [login, { isLoading, error }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    try {
      const session = await login({ email: email.trim(), password }).unwrap();
      dispatch(staffSignedIn(session));
      await saveStaff(session);
    } catch {
      // The mutation's `error` below shows what went wrong.
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
      <Text style={[styles.heading, { color: theme.text }]}>Staff sign in</Text>
      <Text style={{ color: theme.muted }}>For shop staff. Customers do not need an account.</Text>
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: theme.danger }}>
          {errorMessage(error)}
        </Text>
      ) : null}
      <Button title="Sign in" onPress={submit} loading={isLoading} disabled={!email || !password} />
    </ScrollView>
  );
}

function Queue({ name }: { name: string }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { data, error, isLoading, isFetching, refetch } = useGetQueueQuery('ALL');
  const [updateStatus, update] = useUpdateStatusMutation();
  useQueueStream();

  const signOut = async () => {
    await clearStaff();
    dispatch(staffSignedOut());
    dispatch(api.util.resetApiState());
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const next = NEXT_STATUS[item.status];
    return (
      <OrderCard order={item} showCustomer>
        {next ? (
          <Button
            title={`Mark as ${STATUS_LABEL[next].toLowerCase()}`}
            onPress={() => updateStatus({ id: item.id, status: next })}
            loading={update.isLoading && update.originalArgs?.id === item.id}
          />
        ) : null}
      </OrderCard>
    );
  };

  if (isLoading) return <Loading label="Loading the queue" />;
  const problem = update.error ?? error;
  return (
    <FlatList
      data={data}
      keyExtractor={(order) => String(order.id)}
      renderItem={renderOrder}
      contentContainerStyle={styles.list}
      refreshing={isFetching}
      onRefresh={refetch}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={[styles.shrink, { color: theme.text }]}>Signed in as {name}</Text>
          <Button title="Sign out" variant="outline" onPress={signOut} />
          {problem ? (
            <Text accessibilityRole="alert" style={{ color: theme.danger }}>
              {errorMessage(problem)}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={problem ? undefined : <Message title="The queue is empty" />}
    />
  );
}

const styles = StyleSheet.create({
  form: { padding: 16, gap: 16 },
  heading: { fontSize: 24, fontWeight: '700' },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  shrink: { flexShrink: 1 },
});
