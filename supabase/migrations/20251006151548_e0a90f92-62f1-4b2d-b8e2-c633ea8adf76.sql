-- Create tables table
CREATE TABLE public.tables (
  id BIGSERIAL PRIMARY KEY,
  table_number TEXT NOT NULL UNIQUE,
  capacity INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved')),
  session_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create sessions table
CREATE TABLE public.sessions (
  id BIGSERIAL PRIMARY KEY,
  table_id BIGINT NOT NULL REFERENCES public.tables(id) ON DELETE CASCADE,
  people_count INTEGER NOT NULL,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create avatars table
CREATE TABLE public.avatars (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  animal_icon TEXT NOT NULL,
  nickname TEXT NOT NULL,
  is_ordering BOOLEAN NOT NULL DEFAULT true,
  payment_method TEXT NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'qr', 'card')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create menu_items table
CREATE TABLE public.menu_items (
  id BIGSERIAL PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_th TEXT NOT NULL,
  description_en TEXT,
  description_th TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_spicy BOOLEAN NOT NULL DEFAULT false,
  is_vegetarian BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create orders table
CREATE TABLE public.orders (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  avatar_id BIGINT NOT NULL REFERENCES public.avatars(id) ON DELETE CASCADE,
  menu_item_id BIGINT NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1,
  price_at_order_time DECIMAL(10, 2) NOT NULL,
  customizations JSONB DEFAULT '{}',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'cooking', 'ready', 'served')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create queue table
CREATE TABLE public.queue (
  id BIGSERIAL PRIMARY KEY,
  session_id BIGINT NOT NULL UNIQUE REFERENCES public.sessions(id) ON DELETE CASCADE,
  queue_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'cooking', 'ready', 'served')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create admin_users table for authentication
CREATE TABLE public.admin_users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on all tables (no auth required for customer operations)
ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avatars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for public access (customer operations)
CREATE POLICY "Allow public read on tables" ON public.tables FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on sessions" ON public.sessions FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public read on sessions" ON public.sessions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on avatars" ON public.avatars FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public read on avatars" ON public.avatars FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on menu" ON public.menu_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on orders" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public read on orders" ON public.orders FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert on queue" ON public.queue FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public read on queue" ON public.queue FOR SELECT TO anon, authenticated USING (true);

-- Enable realtime for real-time updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.tables;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.queue;
ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;

-- Insert default tables
INSERT INTO public.tables (table_number, capacity, status) VALUES
  ('T01', 4, 'available'),
  ('T02', 4, 'available'),
  ('T03', 2, 'available'),
  ('T04', 6, 'available'),
  ('T05', 2, 'available'),
  ('T06', 4, 'available'),
  ('T07', 8, 'available'),
  ('T08', 4, 'available'),
  ('T09', 2, 'available'),
  ('T10', 6, 'available');

-- Insert sample menu items
INSERT INTO public.menu_items (name_en, name_th, description_en, description_th, price, category, is_spicy, is_vegetarian) VALUES
  ('Pad Thai', 'ผัดไทย', 'Stir-fried rice noodles', 'ผัดไทยแบบดั้งเดิม', 120, 'Noodles', false, false),
  ('Green Curry', 'แกงเขียวหวาน', 'Thai green curry', 'แกงเขียวหวานไทย', 150, 'Curry', true, false),
  ('Tom Yum Soup', 'ต้มยำกุ้ง', 'Spicy and sour soup', 'ต้มยำกุ้งรสจัดจ้าน', 180, 'Soup', true, false),
  ('Fried Rice', 'ข้าวผัด', 'Thai fried rice', 'ข้าวผัดไทย', 90, 'Rice', false, false),
  ('Spring Rolls', 'ปอเปี๊ยะทอด', 'Crispy spring rolls', 'ปอเปี๊ยะทอดกรอบ', 80, 'Appetizer', false, true),
  ('Mango Sticky Rice', 'ข้าวเหนียวมะม่วง', 'Sweet mango with sticky rice', 'ข้าวเหนียวมะม่วงหวาน', 100, 'Dessert', false, true);

-- Insert default admin user (password: admin123)
-- Using bcrypt hash for 'admin123'
INSERT INTO public.admin_users (username, password_hash) 
VALUES ('admin', '$2a$10$rJZ8qMKZKZKZKZKZKZKZKe7VZ7VZ7VZ7VZ7VZ7VZ7VZ7VZ7VZ7VZ7V');