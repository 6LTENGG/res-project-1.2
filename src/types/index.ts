export interface Avatar {
  id: number;
  animal: string;
  nickname: string;
  isOrdering: boolean;
  paymentMethod: 'cash' | 'qr' | 'card';
  avatar_id?: number;
}

export interface MenuItem {
  id: number;
  name_en: string;
  name_th: string;
  description_en?: string;
  description_th?: string;
  price: number;
  category: string;
  icon: string;
  is_spicy?: boolean;
  is_vegetarian?: boolean;
  is_popular?: boolean;
  is_available?: boolean;
}

export interface CartItem {
  cartId: number;
  menuItemId: number;
  avatarId: number;
  avatarNickname: string;
  avatarIcon: string;
  name: string;
  price: number;
  quantity: number;
  spicyLevel: number;
  protein: string;
  notes: string;
  customizations: Record<string, any>;
}

export interface Table {
  id: number;
  table_number: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved';
  session_id?: number;
}

export interface Session {
  id: number;
  table_id: number;
  table_number: string;
  people_count: number;
  start_time: string;
  end_time?: string;
  status: 'active' | 'completed';
}

export interface Order {
  id: number;
  session_id: number;
  avatar_id: number;
  menu_item_id: number;
  quantity: number;
  status: 'pending' | 'preparing' | 'cooking' | 'ready' | 'served';
  customizations?: Record<string, any>;
  price_at_order_time: number;
  notes?: string;
  created_at: string;
}

export interface QueueEntry {
  id: number;
  session_id: number;
  queue_number: string;
  table_number: string;
  people_count: number;
  status: 'pending' | 'preparing' | 'cooking' | 'ready' | 'served';
  avatars: Avatar[];
  orders: Array<Order & { avatar_nickname: string; item_name: string }>;
  created_at: string;
}

export interface CheckoutData {
  paymentType: 'split' | 'together';
  avatarPayments?: Array<{
    avatarId: number;
    paymentMethod: 'cash' | 'qr' | 'card';
    amount: number;
  }>;
  totalPayment?: {
    paymentMethod: 'cash' | 'qr' | 'card';
    amount: number;
  };
}
