import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import type { OrderStatus } from '../types';
import { STATUS_LABEL } from '../utils/format';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outline';
}

export function Button({ title, onPress, loading, disabled, variant = 'primary' }: ButtonProps) {
  const theme = useTheme();
  const primary = variant === 'primary';
  const color = primary ? theme.onPrimary : theme.primary;
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!blocked, busy: !!loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: theme.primary, backgroundColor: primary ? theme.primary : 'transparent' },
        (pressed || blocked) && { opacity: 0.6 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text style={[styles.buttonText, { color }]}>{title}</Text>
      )}
    </Pressable>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function Field({ label, error, style, ...input }: FieldProps) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.muted}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.surface,
            borderColor: error ? theme.danger : theme.border,
          },
          style,
        ]}
        {...input}
      />
      {error ? <Text style={{ color: theme.danger }}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {children}
    </View>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const theme = useTheme();
  const color = theme.status[status];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={{ color, fontWeight: '600', fontSize: 13 }}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

interface MessageProps {
  title: string;
  detail?: string;
  action?: { title: string; onPress: () => void; loading?: boolean };
}

export function Message({ title, detail, action }: MessageProps) {
  const theme = useTheme();
  return (
    <View style={styles.message}>
      <Text style={[styles.messageTitle, { color: theme.text }]}>{title}</Text>
      {detail ? <Text style={[styles.messageDetail, { color: theme.muted }]}>{detail}</Text> : null}
      {action ? <Button variant="outline" {...action} /> : null}
    </View>
  );
}

export function Loading({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.message}>
      <ActivityIndicator size="large" color={theme.primary} />
      <Text style={{ color: theme.muted }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 10 },
  badge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  message: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  messageTitle: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  messageDetail: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
});
