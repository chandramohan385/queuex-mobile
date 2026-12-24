import { useEffect } from 'react';
import EventSource from 'react-native-sse';
import { API_BASE } from '../config';
import { useAppDispatch, useAppSelector } from '../store';
import { api } from '../store/api';
import type { Order } from '../types';
import { notifyOrderReady } from '../utils/notifications';

type StreamEvent = 'STATUS_CHANGED' | 'ORDER_CREATED';

/** Live status for one ticket: patches the cached order whenever the server pushes a change. */
export function useOrderStream(token: string, active: boolean) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!active) return;
    const source = new EventSource<StreamEvent>(
      `${API_BASE}/events/orders/${encodeURIComponent(token)}`,
    );
    source.addEventListener('STATUS_CHANGED', (event) => {
      if (!event.data) return;
      const change = JSON.parse(event.data) as Pick<Order, 'status'>;
      dispatch(
        api.util.updateQueryData('getOrder', token, (order) => {
          order.status = change.status;
        }),
      );
      dispatch(api.util.invalidateTags(['MyOrders']));
      if (change.status === 'READY') notifyOrderReady(token).catch(() => {});
    });
    return () => {
      source.removeAllEventListeners();
      source.close();
    };
  }, [token, active, dispatch]);
}

/** Refreshes the staff queue when any order is created or changes. */
export function useQueueStream() {
  const dispatch = useAppDispatch();
  const staffToken = useAppSelector((state) => state.session.staff?.token);

  useEffect(() => {
    if (!staffToken) return;
    const source = new EventSource<StreamEvent>(`${API_BASE}/events/orders`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    const refresh = () => dispatch(api.util.invalidateTags(['Queue']));
    source.addEventListener('ORDER_CREATED', refresh);
    source.addEventListener('STATUS_CHANGED', refresh);
    return () => {
      source.removeAllEventListeners();
      source.close();
    };
  }, [staffToken, dispatch]);
}
