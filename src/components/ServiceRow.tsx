import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import type { Service } from '../types';
import { formatMoney, formatUnit } from '../utils/format';
import { Card } from './ui';

interface Props {
  service: Service;
  quantity: number;
  onChange: (service: Service, by: number) => void;
}

/** Memoised so changing one quantity does not re-render every row in the list. */
export const ServiceRow = memo(function ServiceRow({ service, quantity, onChange }: Props) {
  const theme = useTheme();

  const stepper = (symbol: string, label: string, by: number, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${service.name}`}
      disabled={disabled}
      onPress={() => onChange(service, by)}
      style={({ pressed }) => [
        styles.step,
        { borderColor: theme.primary, opacity: disabled ? 0.3 : pressed ? 0.6 : 1 },
      ]}
    >
      <Text style={[styles.stepText, { color: theme.primary }]}>{symbol}</Text>
    </Pressable>
  );

  return (
    <Card>
      <Text style={[styles.name, { color: theme.text }]}>{service.name}</Text>
      {service.description ? <Text style={{ color: theme.muted }}>{service.description}</Text> : null}
      <View style={styles.footer}>
        <Text style={{ color: theme.text }}>
          <Text style={styles.price}>{formatMoney(service.base_price)}</Text>{' '}
          {formatUnit(service.unit)}
        </Text>
        <View style={styles.stepper}>
          {stepper('−', 'Remove one', -1, quantity === 0)}
          <Text
            accessibilityLabel={`${quantity} selected`}
            style={[styles.quantity, { color: theme.text }]}
          >
            {quantity}
          </Text>
          {stepper('+', 'Add one', 1)}
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  name: { fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  price: { fontSize: 16, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  step: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, lineHeight: 26 },
  quantity: { minWidth: 44, textAlign: 'center', fontSize: 17, fontWeight: '600' },
});
