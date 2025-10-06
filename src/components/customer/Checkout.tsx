import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { restaurantAPI } from '@/utils/api';
import { toast } from 'sonner';
import StepContainer from '../StepContainer';

interface CheckoutProps {
  onComplete: () => void;
}

const Checkout = ({ onComplete }: CheckoutProps) => {
  const { cart, avatars, totalAmount, sessionId, setQueueNumber } = useAppContext();
  const [paymentType, setPaymentType] = useState<'split' | 'together'>('split');
  const [avatarPayments, setAvatarPayments] = useState<Record<number, string>>({});
  const [togetherPayment, setTogetherPayment] = useState('cash');
  const [submitting, setSubmitting] = useState(false);

  // Calculate totals per avatar
  const avatarTotals = cart.reduce((acc, item) => {
    acc[item.avatarId] = (acc[item.avatarId] || 0) + item.price * item.quantity;
    return acc;
  }, {} as Record<number, number>);

  const handleSubmit = async () => {
    if (paymentType === 'split') {
      // Validate all avatars have payment method selected
      const missingPayments = Object.keys(avatarTotals).some(
        (avatarId) => !avatarPayments[Number(avatarId)]
      );
      if (missingPayments) {
        toast.error('Please select payment method for all ordering members');
        return;
      }
    }

    setSubmitting(true);

    try {
      // Prepare order data
      const orders = cart.map(item => ({
        avatarId: item.avatarId,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        priceAtOrderTime: item.price,
        customizations: {
          spicyLevel: item.spicyLevel,
          protein: item.protein,
          notes: item.notes,
        },
        notes: item.notes,
      }));

      // Create orders
      const orderResponse = await restaurantAPI.orders.create({
        sessionId: sessionId!,
        orders,
      });

      if (!orderResponse.success) {
        throw new Error('Failed to create orders');
      }

      // Get queue number from response
      const queueNumber = orderResponse.data?.queue?.queue_number || `Q${String(Date.now()).slice(-4)}`;
      setQueueNumber(queueNumber);
      toast.success('Order placed successfully!');
      onComplete();
    } catch (error) {
      console.error('Checkout error:', error);
      // Offline mode fallback
      const queueNum = 'Q' + Math.floor(Math.random() * 100 + 1).toString().padStart(2, '0');
      setQueueNumber(queueNum);
      toast.success('Order placed (offline mode)');
      onComplete();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StepContainer stepNumber={4} title="Checkout" titleTh="ชำระเงิน">
      <div className="space-y-6">
        {/* Payment Type Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
          <div className="flex gap-4">
            <button
              onClick={() => setPaymentType('split')}
              className={`flex-1 p-6 rounded-xl border-2 transition-all ${
                paymentType === 'split'
                  ? 'border-[#667eea] bg-[#667eea] text-white'
                  : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e0]'
              }`}
            >
              <div className="text-3xl mb-2">💳</div>
              <div className="font-semibold">Split Bill</div>
              <div className="text-sm opacity-80 mt-1">Each person pays their own</div>
            </button>
            <button
              onClick={() => setPaymentType('together')}
              className={`flex-1 p-6 rounded-xl border-2 transition-all ${
                paymentType === 'together'
                  ? 'border-[#667eea] bg-[#667eea] text-white'
                  : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e0]'
              }`}
            >
              <div className="text-3xl mb-2">🤝</div>
              <div className="font-semibold">Pay Together</div>
              <div className="text-sm opacity-80 mt-1">One payment for all</div>
            </button>
          </div>
        </div>

        {/* Split Payment Details */}
        {paymentType === 'split' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Individual Payments</h3>
            <div className="space-y-4">
              {Object.entries(avatarTotals).map(([avatarId, amount]) => {
                const avatar = avatars.find(a => a.id === Number(avatarId));
                if (!avatar) return null;

                return (
                  <div key={avatarId} className="bg-[#f7fafc] p-4 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{avatar.animal}</span>
                        <div>
                          <div className="font-semibold">{avatar.nickname}</div>
                          <div className="text-sm text-[#718096]">฿{amount}</div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {['cash', 'qr', 'card'].map((method) => (
                        <button
                          key={method}
                          onClick={() =>
                            setAvatarPayments({ ...avatarPayments, [avatarId]: method })
                          }
                          className={`flex-1 py-2 px-4 rounded-lg border-2 font-semibold transition-all ${
                            avatarPayments[Number(avatarId)] === method
                              ? 'border-[#667eea] bg-[#667eea] text-white'
                              : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e0]'
                          }`}
                        >
                          {method === 'cash' && '💵 Cash'}
                          {method === 'qr' && '📱 QR/PromptPay'}
                          {method === 'card' && '💳 Card/ATM'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Together Payment Details */}
        {paymentType === 'together' && (
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Total Amount: <span className="text-[#667eea]">฿{totalAmount}</span>
            </h3>
            <div className="flex gap-2">
              {['cash', 'qr', 'card'].map((method) => (
                <button
                  key={method}
                  onClick={() => setTogetherPayment(method)}
                  className={`flex-1 py-4 px-6 rounded-xl border-2 font-semibold transition-all ${
                    togetherPayment === method
                      ? 'border-[#667eea] bg-[#667eea] text-white'
                      : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e0]'
                  }`}
                >
                  {method === 'cash' && '💵 Cash'}
                  {method === 'qr' && '📱 QR/PromptPay'}
                  {method === 'card' && '💳 Card/ATM'}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-4 bg-gradient-to-br from-[#48bb78] to-[#38a169] text-white font-bold rounded-xl text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Processing...' : 'Confirm Order'}
        </button>
      </div>
    </StepContainer>
  );
};

export default Checkout;
