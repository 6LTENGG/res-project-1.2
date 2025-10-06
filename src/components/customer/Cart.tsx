import { useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Trash2, ShoppingCart } from 'lucide-react';

interface CartProps {
  onCheckout: () => void;
}

const Cart = ({ onCheckout }: CartProps) => {
  const { cart, setCart, totalAmount, setTotalAmount } = useAppContext();

  useEffect(() => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setTotalAmount(total);
  }, [cart, setTotalAmount]);

  const removeItem = (cartId: number) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const updateQuantity = (cartId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(cartId);
      return;
    }
    setCart(cart.map(item =>
      item.cartId === cartId ? { ...item, quantity: newQuantity } : item
    ));
  };

  // Group cart items by avatar
  const groupedCart = cart.reduce((acc, item) => {
    const key = item.avatarId;
    if (!acc[key]) {
      acc[key] = {
        avatar: { id: item.avatarId, nickname: item.avatarNickname, icon: item.avatarIcon },
        items: [],
      };
    }
    acc[key].items.push(item);
    return acc;
  }, {} as Record<number, { avatar: { id: number; nickname: string; icon: string }; items: typeof cart }>);

  if (cart.length === 0) {
    return (
      <div className="fixed right-5 top-[100px] w-[300px] bg-white rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.1)] z-50 p-8 text-center">
        <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-[#cbd5e0]" />
        <p className="text-[#718096]">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="fixed right-5 top-[100px] w-[300px] bg-white rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.1)] z-50 max-h-[70vh] overflow-y-auto">
      <div className="p-5 border-b border-[#e2e8f0] flex justify-between items-center sticky top-0 bg-white z-10">
        <h3 className="text-lg font-bold">Your Order</h3>
        <span className="bg-[#667eea] text-white px-2.5 py-1 rounded-full text-sm font-bold">
          {cart.length}
        </span>
      </div>

      <div className="p-5 space-y-4">
        {Object.values(groupedCart).map(({ avatar, items }) => (
          <div key={avatar.id} className="border-b border-[#e2e8f0] pb-4 last:border-b-0">
            <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-[#667eea]">
              <span className="text-xl">{avatar.icon}</span>
              <span>{avatar.nickname}</span>
            </div>
            {items.map((item) => (
              <div key={item.cartId} className="mb-3 bg-[#f7fafc] p-3 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className="text-xs text-[#718096] mt-1">
                      {item.protein !== 'Original' && `${item.protein} • `}
                      {'🌶️'.repeat(item.spicyLevel)}
                    </div>
                    {item.notes && (
                      <div className="text-xs text-[#718096] italic mt-1">{item.notes}</div>
                    )}
                  </div>
                  <button
                    onClick={() => removeItem(item.cartId)}
                    className="text-[#f56565] hover:text-[#e53e3e] ml-2"
                    aria-label={`Remove ${item.name} from cart`}
                    title={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                      className="w-6 h-6 bg-[#e2e8f0] rounded-full text-sm font-bold hover:bg-[#cbd5e0]"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                      className="w-6 h-6 bg-[#e2e8f0] rounded-full text-sm font-bold hover:bg-[#cbd5e0]"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-bold text-[#667eea]">฿{item.price * item.quantity}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="p-5 border-t border-[#e2e8f0] sticky bottom-0 bg-white">
        <div className="flex justify-between items-center mb-4">
          <span className="font-bold">Total</span>
          <span className="text-2xl font-bold text-[#667eea]">฿{totalAmount}</span>
        </div>
        <button
          onClick={onCheckout}
          className="w-full py-3 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-bold rounded-xl hover:shadow-lg transition-all"
        >
          Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
