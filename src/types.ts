export type OrderStatus = 'QUEUED' | 'PROCESSING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface Service {
  id: number;
  name: string;
  category: string;
  description?: string;
  base_price: string | number;
  unit: string;
}

export interface OrderItem {
  id?: number;
  service_id: number;
  service_name?: string;
  name?: string;
  quantity: number;
  unit_price: string | number;
  subtotal: string | number;
}

export interface OrderFile {
  id?: number;
  file_name: string;
  page_count?: number;
}

export interface Order {
  id: number;
  token_number: string;
  customer_name: string;
  customer_phone: string;
  status: OrderStatus;
  total_amount: string | number;
  notes?: string;
  created_at: string;
  item_count?: string | number;
  file_count?: string | number;
  items?: OrderItem[];
  files?: OrderFile[];
}

export interface UploadFile {
  file_name: string;
  file_url: string;
  file_size_bytes: number;
  mime_type: string;
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  notes?: string;
  items: { service_id: number; quantity: number }[];
  files: UploadFile[];
}

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: string;
}
