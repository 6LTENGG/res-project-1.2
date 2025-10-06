import { createContext, useContext, useState, ReactNode } from 'react';
import { Avatar, CartItem, MenuItem } from '@/types';

interface AppContextType {
  // Language
  language: 'en' | 'th';
  setLanguage: (lang: 'en' | 'th') => void;

  // Table & Session
  tableId: number | null;
  setTableId: (id: number | null) => void;
  tableNumber: string | null;
  setTableNumber: (num: string | null) => void;
  sessionId: number | null;
  setSessionId: (id: number | null) => void;

  // People & Avatars
  peopleCount: number;
  setPeopleCount: (count: number) => void;
  avatars: Avatar[];
  setAvatars: (avatars: Avatar[]) => void;

  // Menu & Cart
  menuData: MenuItem[];
  setMenuData: (data: MenuItem[]) => void;
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  totalAmount: number;
  setTotalAmount: (amount: number) => void;

  // Order Status
  queueNumber: string | null;
  setQueueNumber: (num: string | null) => void;
  orderStatus: 'pending' | 'preparing' | 'cooking' | 'ready' | 'served';
  setOrderStatus: (status: 'pending' | 'preparing' | 'cooking' | 'ready' | 'served') => void;

  // Admin
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;

  // Reset
  resetApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<'en' | 'th'>('en');
  const [tableId, setTableId] = useState<number | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [peopleCount, setPeopleCount] = useState(2);
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [menuData, setMenuData] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [queueNumber, setQueueNumber] = useState<string | null>(null);
  const [orderStatus, setOrderStatus] = useState<'pending' | 'preparing' | 'cooking' | 'ready' | 'served'>('pending');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const resetApp = () => {
    setPeopleCount(2);
    setAvatars([]);
    setCart([]);
    setTotalAmount(0);
    setTableId(null);
    setTableNumber(null);
    setSessionId(null);
    setQueueNumber(null);
    setOrderStatus('pending');
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        tableId,
        setTableId,
        tableNumber,
        setTableNumber,
        sessionId,
        setSessionId,
        peopleCount,
        setPeopleCount,
        avatars,
        setAvatars,
        menuData,
        setMenuData,
        cart,
        setCart,
        totalAmount,
        setTotalAmount,
        queueNumber,
        setQueueNumber,
        orderStatus,
        setOrderStatus,
        adminToken,
        setAdminToken,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
