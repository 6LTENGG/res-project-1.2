import { supabase } from '@/integrations/supabase/client';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export const restaurantAPI = {
  // Tables
  tables: {
    getAll: async (): Promise<ApiResponse> => {
      const { data, error } = await supabase.from('tables').select('*').order('table_number');
      return error ? { success: false, error: error.message } : { success: true, data };
    },
    
    select: async (tableId: number, peopleCount: number): Promise<ApiResponse> => {
      // Create session
      const { data: session, error: sessionError } = await supabase
        .from('sessions')
        .insert({ table_id: tableId, people_count: peopleCount })
        .select()
        .single();
      
      if (sessionError) return { success: false, error: sessionError.message };
      
      // Update table status
      const { error: tableError } = await supabase
        .from('tables')
        .update({ status: 'occupied', session_id: session.id })
        .eq('id', tableId);
      
      if (tableError) return { success: false, error: tableError.message };
      
      return { success: true, data: session };
    },
    
    updateStatus: async (tableId: number, status: string, token: string): Promise<ApiResponse> => {
      const { error } = await supabase
        .from('tables')
        .update({ status, session_id: status === 'available' ? null : undefined })
        .eq('id', tableId);
      
      return error ? { success: false, error: error.message } : { success: true, data: { tableId, status } };
    },
  },

  // Sessions
  sessions: {
    create: async (data: { tableId: number; peopleCount: number; avatars: any[] }): Promise<ApiResponse> => {
      // Create session
      const { data: session, error: sessionError } = await supabase
        .from('sessions')
        .insert({ table_id: data.tableId, people_count: data.peopleCount })
        .select()
        .single();
      
      if (sessionError) return { success: false, error: sessionError.message };
      
      // Create avatars
      const avatarsToInsert = data.avatars.map(avatar => ({
        session_id: session.id,
        animal_icon: avatar.animal,
        nickname: avatar.nickname,
        is_ordering: avatar.isOrdering,
        payment_method: avatar.paymentMethod
      }));
      
      const { data: avatars, error: avatarError } = await supabase
        .from('avatars')
        .insert(avatarsToInsert)
        .select();
      
      if (avatarError) return { success: false, error: avatarError.message };
      
      return { success: true, data: { session, avatars } };
    },
  },

  // Menu
  menu: {
    getAll: async (): Promise<ApiResponse> => {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('is_available', true)
        .order('category');
      return error ? { success: false, error: error.message } : { success: true, data };
    },
    
    create: async (data: any, token: string): Promise<ApiResponse> => {
      const { data: item, error } = await supabase
        .from('menu_items')
        .insert(data)
        .select()
        .single();
      return error ? { success: false, error: error.message } : { success: true, data: item };
    },
    
    update: async (itemId: number, data: any, token: string): Promise<ApiResponse> => {
      const { data: item, error } = await supabase
        .from('menu_items')
        .update(data)
        .eq('id', itemId)
        .select()
        .single();
      return error ? { success: false, error: error.message } : { success: true, data: item };
    },
    
    delete: async (itemId: number, token: string): Promise<ApiResponse> => {
      const { error } = await supabase.from('menu_items').delete().eq('id', itemId);
      return error ? { success: false, error: error.message } : { success: true, data: { id: itemId } };
    },
  },

  // Orders
  orders: {
    create: async (data: {
      sessionId: number;
      orders: Array<{
        avatarId: number;
        menuItemId: number;
        quantity: number;
        priceAtOrderTime: number;
        customizations: any;
        notes?: string;
      }>;
    }): Promise<ApiResponse> => {
      // Insert orders
      const ordersToInsert = data.orders.map(order => ({
        session_id: data.sessionId,
        avatar_id: order.avatarId,
        menu_item_id: order.menuItemId,
        quantity: order.quantity,
        price_at_order_time: order.priceAtOrderTime,
        customizations: order.customizations,
        notes: order.notes || ''
      }));
      
      const { data: orders, error: orderError } = await supabase
        .from('orders')
        .insert(ordersToInsert)
        .select();
      
      if (orderError) return { success: false, error: orderError.message };
      
      // Create queue entry
      const queueNumber = `Q${String(Date.now()).slice(-4)}`;
      const { data: queue, error: queueError } = await supabase
        .from('queue')
        .insert({ session_id: data.sessionId, queue_number: queueNumber })
        .select()
        .single();
      
      if (queueError) return { success: false, error: queueError.message };
      
      return { success: true, data: { orders, queue } };
    },
    
    getBySession: async (sessionId: number): Promise<ApiResponse> => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('session_id', sessionId);
      return error ? { success: false, error: error.message } : { success: true, data };
    },
  },

  // Admin
  admin: {
    login: async (username: string, password: string): Promise<ApiResponse> => {
      const { data, error } = await supabase.functions.invoke('admin-login', {
        body: { username, password }
      });
      
      return error ? { success: false, error: error.message } : data;
    },
    
    getQueue: async (token: string): Promise<ApiResponse> => {
      const { data: queueData, error } = await supabase
        .from('queue')
        .select(`
          *,
          sessions!inner(
            id,
            table_id,
            people_count,
            tables!inner(table_number)
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) return { success: false, error: error.message };
      
      // Format data to match frontend expectations
      const formattedQueue = await Promise.all(queueData.map(async (q: any) => {
        // Get avatars for this session
        const { data: avatars } = await supabase
          .from('avatars')
          .select('*')
          .eq('session_id', q.session_id);
        
        // Get orders for this session
        const { data: orders } = await supabase
          .from('orders')
          .select(`
            *,
            menu_items(name_en),
            avatars(nickname)
          `)
          .eq('session_id', q.session_id);
        
        return {
          id: q.id,
          session_id: q.session_id,
          queue_number: q.queue_number,
          table_number: q.sessions.tables.table_number,
          people_count: q.sessions.people_count,
          status: q.status,
          avatars: avatars?.map(a => ({
            nickname: a.nickname,
            animal: a.animal_icon,
            paymentMethod: a.payment_method
          })),
          orders: orders?.map(o => ({
            item_name: o.menu_items?.name_en,
            avatar_nickname: o.avatars?.nickname,
            quantity: o.quantity,
            price_at_order_time: o.price_at_order_time
          }))
        };
      }));
      
      return { success: true, data: formattedQueue };
    },
    
    updateOrderStatus: async (orderId: number, status: string, token: string): Promise<ApiResponse> => {
      // Update queue status
      const { error } = await supabase
        .from('queue')
        .update({ status })
        .eq('id', orderId);
      
      return error ? { success: false, error: error.message } : { success: true, data: { orderId, status } };
    },
  },
};
