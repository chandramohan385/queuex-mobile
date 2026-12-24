import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Field } from '../components/ui';
import type { RootParams } from '../navigation/types';
import { useAppDispatch, useAppSelector } from '../store';
import { errorMessage, useCreateOrderMutation } from '../store/api';
import { addFile, clearCart, removeFile, selectLines, selectTotal } from '../store/cartSlice';
import { customerSaved } from '../store/sessionSlice';
import { useTheme } from '../theme/ThemeContext';
import { FileTooLargeError, pickDocument } from '../utils/files';
import { formatMoney } from '../utils/format';
import { prepareNotifications } from '../utils/notifications';
import { saveCustomer } from '../utils/storage';
import { normalisePhone, validateCustomer, type FormErrors } from '../utils/validation';

export function CheckoutScreen({ navigation }: NativeStackScreenProps<RootParams, 'Checkout'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) => state.session.customer);
  const files = useAppSelector((state) => state.cart.files);
  const lines = useAppSelector(selectLines);
  const total = useAppSelector(selectTotal);
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const [name, setName] = useState(saved?.name ?? '');
  const [phone, setPhone] = useState(saved?.phone ?? '');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [problem, setProblem] = useState<string | null>(null);

  const attach = async () => {
    setProblem(null);
    try {
      const file = await pickDocument();
      if (file) dispatch(addFile(file));
    } catch (error) {
      setProblem(
        error instanceof FileTooLargeError ? error.message : 'That file could not be read. Try another.',
      );
    }
  };

  const submit = async () => {
    const found = validateCustomer({ name, phone });
    setErrors(found);
    setProblem(null);
    const cleanPhone = normalisePhone(phone);
    if (Object.keys(found).length > 0 || !cleanPhone) return;

    const customer = { name: name.trim(), phone: cleanPhone };
    try {
      const order = await createOrder({
        customer_name: customer.name,
        customer_phone: customer.phone,
        notes: notes.trim(),
        items: lines.map(({ service, quantity }) => ({ service_id: service.id, quantity })),
        files,
      }).unwrap();
      dispatch(customerSaved(customer));
      dispatch(clearCart());
      // Neither of these should stop the customer from seeing their ticket.
      saveCustomer(customer).catch(() => {});
      prepareNotifications().catch(() => {});
      navigation.replace('Ticket', { token: order.token_number });
    } catch (error) {
      setProblem(errorMessage(error));
    }
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Card>
          {lines.map(({ service, quantity }) => (
            <View key={service.id} style={styles.row}>
              <Text style={[styles.shrink, { color: theme.text }]}>
                {quantity} × {service.name}
              </Text>
              <Text style={{ color: theme.text }}>
                {formatMoney(Number(service.base_price) * quantity)}
              </Text>
            </View>
          ))}
          <View style={[styles.row, styles.totalRow, { borderColor: theme.border }]}>
            <Text style={[styles.total, { color: theme.text }]}>Total</Text>
            <Text style={[styles.total, { color: theme.text }]}>{formatMoney(total)}</Text>
          </View>
        </Card>

        <Field label="Name" value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
        <Field
          label="Mobile number"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
        <Field label="Notes for the shop (optional)" value={notes} onChangeText={setNotes} />

        {files.map((file, index) => (
          <View key={`${file.file_name}-${index}`} style={styles.row}>
            <Text numberOfLines={1} style={[styles.shrink, { color: theme.text }]}>
              {file.file_name}
            </Text>
            <Button title="Remove" variant="outline" onPress={() => dispatch(removeFile(index))} />
          </View>
        ))}
        <Button title="Attach PDF or image" variant="outline" onPress={attach} />

        {problem ? (
          <Text accessibilityRole="alert" style={{ color: theme.danger }}>
            {problem}
          </Text>
        ) : null}
        <Button title="Place order" onPress={submit} loading={isLoading} disabled={lines.length === 0} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 16, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  shrink: { flexShrink: 1 },
  totalRow: { borderTopWidth: 1, paddingTop: 10 },
  total: { fontSize: 17, fontWeight: '700' },
});
