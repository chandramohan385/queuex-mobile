import type { OrderStatus } from '../types';

export function formatMoney(value: string | number): string {
  const amount = Number(value);
  return `₹${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
}

export function formatUnit(unit: string): string {
  return unit.replace(/_/g, ' ');
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  QUEUED: 'In queue',
  PROCESSING: 'Printing',
  READY: 'Ready to collect',
  COMPLETED: 'Collected',
  CANCELLED: 'Cancelled',
};

/** Mirrors the server's state machine: the one forward step staff can take from each status. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  QUEUED: 'PROCESSING',
  PROCESSING: 'READY',
  READY: 'COMPLETED',
};
