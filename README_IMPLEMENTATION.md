# Digital Restaurant Ordering System - React Implementation

This is a fully converted React + TypeScript implementation of the restaurant ordering system with all requested features.

## ✅ Completed Features

### Customer Flow
- **Table Selection**: Select table and group size before ordering
- **Avatar Creation**: Create personalized avatars (animal icon + nickname) for each person
- **Item Assignment**: Assign each order item to specific avatars in the modal
- **Cart Grouping**: Cart displays items grouped by avatar
- **Split/Together Payment**: Choose to split bill by avatar or pay together
- **Payment Methods**: Select cash/QR/card per avatar or for whole table
- **Real-time Status**: Live order status tracking via Socket.IO

### Admin Dashboard
- **Queue Management**: View all orders with avatar details and payment info
- **Menu Management**: Full CRUD operations for menu items
- **Table Management**: Update table status (available/occupied/reserved)
- **Real-time Updates**: Receive instant notifications for new orders

### Technical Features
- Socket.IO integration for real-time two-way sync
- Offline mode fallback when backend unavailable
- Persistent orders with `price_at_order_time`
- All customizations saved (spicy level, protein, notes)
- Responsive design matching original exactly

## 🔌 Required Backend Endpoints

```typescript
// Tables
GET    /api/tables              - Get all tables
POST   /api/tables/scan         - { tableNumber: string }
POST   /api/tables/select       - { tableId: number, peopleCount: number }
PUT    /api/tables/:id/status   - { status: string }

// Sessions
POST   /api/sessions            - { tableId, peopleCount, avatars[] }
GET    /api/sessions/:id
PUT    /api/sessions/:id/end

// Avatars
POST   /api/avatars             - { sessionId, avatars[] }
PUT    /api/avatars/:id         - { paymentMethod, nickname, etc. }

// Menu
GET    /api/menu
POST   /api/menu                - Admin only
PUT    /api/menu/:id            - Admin only
DELETE /api/menu/:id            - Admin only

// Orders
POST   /api/orders              - { sessionId, orders[] }
PUT    /api/orders/:id
GET    /api/orders/session/:id

// Checkout
POST   /api/checkout            - { sessionId, paymentType, payments }

// Admin
POST   /api/admin/login         - { username, password }
GET    /api/admin/queue
PUT    /api/admin/orders/:id/status
```

## 📡 Required Socket.IO Events

### Client → Server
- `select-table` - Reserve table + create session
- `create-avatars` - Save avatars to session
- `new-order` - Create order + queue entry
- `update-order` - Modify order items
- `checkout` - Finalize payments
- `update-table-status` - Admin updates table
- `update-order-status` - Admin updates order

### Server → Clients
- `table-updated` - Broadcast table status changes
- `new-order` - Notify admin of new orders
- `order-updated` - Broadcast order status to customers
- `update-menu` - Notify menu changes
- `session-ended` - Table cleared

## 🔐 Admin Test Credentials
- Username: `admin`
- Password: `admin123`

## 🎨 Design Notes
All original CSS preserved. Background images from Food.jpg and poo.jpg. Exact same glassmorphism effects, gradients, and animations.
