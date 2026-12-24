import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_BASE } from '../config';
import type { CreateOrderPayload, Order, OrderStatus, Service } from '../types';
import { clearStaff, type StaffSession } from '../utils/storage';
import { staffSignedOut } from './sessionSlice';

type SessionRoot = { session: { staff: StaffSession | null } };
type Envelope<T> = { success: boolean; data: T };

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  timeout: 60_000, // Render's free tier can take most of a minute to wake up.
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as SessionRoot).session.staff?.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Signs staff out as soon as the server rejects their token. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extra,
) => {
  const result = await rawBaseQuery(args, api, extra);
  const { staff } = (api.getState() as SessionRoot).session;
  if (result.error?.status === 401 && staff) {
    await clearStaff();
    api.dispatch(staffSignedOut());
  }
  return result;
};

const unwrap = <T>(response: Envelope<T>) => response.data;

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Order', 'Queue', 'MyOrders'],
  endpoints: (build) => ({
    getServices: build.query<Service[], void>({
      query: () => '/services',
      transformResponse: unwrap<Service[]>,
    }),
    createOrder: build.mutation<Order, CreateOrderPayload>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      transformResponse: unwrap<Order>,
      invalidatesTags: ['MyOrders', 'Queue'],
    }),
    getOrder: build.query<Order, string>({
      query: (token) => `/orders/${encodeURIComponent(token)}`,
      transformResponse: unwrap<Order>,
      providesTags: ['Order'],
    }),
    getMyOrders: build.query<Order[], string>({
      query: (phone) => `/orders/customer/${encodeURIComponent(phone)}?days=30`,
      transformResponse: unwrap<Order[]>,
      providesTags: ['MyOrders'],
    }),
    getQueue: build.query<Order[], string>({
      query: (status) => ({ url: '/orders', params: status === 'ALL' ? undefined : { status } }),
      transformResponse: unwrap<Order[]>,
      providesTags: ['Queue'],
    }),
    updateStatus: build.mutation<Order, { id: number; status: OrderStatus }>({
      query: ({ id, status }) => ({ url: `/orders/${id}/status`, method: 'PATCH', body: { status } }),
      transformResponse: unwrap<Order>,
      invalidatesTags: ['Queue', 'Order', 'MyOrders'],
    }),
    login: build.mutation<StaffSession, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: ({ token, user }: StaffSession) => ({ token, user }),
    }),
  }),
});

export const {
  useGetServicesQuery,
  useCreateOrderMutation,
  useGetOrderQuery,
  useGetMyOrdersQuery,
  useGetQueueQuery,
  useUpdateStatusMutation,
  useLoginMutation,
} = api;

export function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'status' in error) {
    const { status, data } = error as { status: unknown; data?: { message?: string } };
    if (status === 'FETCH_ERROR') return 'No connection. Check your internet and try again.';
    if (status === 'TIMEOUT_ERROR') return 'The server took too long to answer. Try again.';
    if (data?.message) return data.message;
  }
  return 'Something went wrong. Try again.';
}
