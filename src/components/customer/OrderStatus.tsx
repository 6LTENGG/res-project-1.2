import { useEffect, useState, useRef } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useRealtimeSubscription } from '@/hooks/useSocket';
import { supabase } from '@/integrations/supabase/client';
import StepContainer from '../StepContainer';

const OrderStatus = () => {
  const { queueNumber, orderStatus, setOrderStatus, sessionId, setQueueNumber } = useAppContext();
  // removed debug payloads
  const [realtimeActive, setRealtimeActive] = useState(false);
  const realtimeTimerRef = useRef<number | null>(null);
  const [lastPollResult, setLastPollResult] = useState<any>(null);

  // Subscribe to realtime changes on the `queue` table. Admin updates the queue.status
  // when changing an order's state, so listen for INSERT/UPDATE and map to customer view.
  useRealtimeSubscription('queue', (payload: any) => {
    try {
  // Debug log so we can inspect the shape of realtime payloads in the browser console
  // eslint-disable-next-line no-console
  console.log('realtime(queue) payload:', payload);

  // mark realtime as active (auto-clear after 10s of inactivity)
  setRealtimeActive(true);
  if (realtimeTimerRef.current) window.clearTimeout(realtimeTimerRef.current);
  realtimeTimerRef.current = window.setTimeout(() => setRealtimeActive(false), 10000);

      if (!payload) return;

      // On INSERT: if a queue row was created for this session, set queue number/status
      if (payload.new?.session_id === sessionId) {
        // If the change concerns our session, re-fetch the authoritative queue row
        (async () => {
          try {
            const { data: q, error: qErr } = await supabase
              .from('queue')
              .select('*')
              .eq('session_id', sessionId)
              .single();

            if (qErr) {
              // eslint-disable-next-line no-console
              console.error('Failed to fetch latest queue row:', qErr);
            } else if (q) {
              const allowedStatuses = ['pending', 'preparing', 'cooking', 'ready', 'served'] as const;
              const s = q.status as any;
              if (s && (allowedStatuses as readonly string[]).includes(s)) {
                setOrderStatus(s as typeof allowedStatuses[number]);
              }
              if (q.queue_number) setQueueNumber(q.queue_number);
            }
          } catch (fetchErr) {
            // eslint-disable-next-line no-console
            console.error('Error fetching queue row:', fetchErr);
          }
        })();
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Realtime queue handler error:', err);
    }
  });

  // Also listen for order updates — some admin flows may update orders directly
  useRealtimeSubscription('orders', (payload: any) => {
    try {
      // eslint-disable-next-line no-console
      console.log('realtime(orders) payload:', payload);

      setRealtimeActive(true);
  if (realtimeTimerRef.current) window.clearTimeout(realtimeTimerRef.current);
  realtimeTimerRef.current = window.setTimeout(() => setRealtimeActive(false), 10000);

      if (!payload) return;


      // If an order row belonging to our session changed and carries a status-like field,
      // map it to overall order status for customer view.
      if ((payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') && payload.new?.session_id === sessionId) {
        // Orders table rows don't have `status` in DB schema, but if admin updates order fields we log them.
        // If you add a status field to orders in future, you could set it here.
        // For now, if queue-based status exists we handle it via queue subscription.
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Realtime orders handler error:', err);
    }
  });

  // Polling fallback: expose an immediate fetch function and also poll periodically.
  const fetchQueueNow = async () => {
    if (!sessionId) return null;
    try {
      const { data: q, error: qErr } = await supabase
        .from('queue')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();

      // expose result for debug panel
      setLastPollResult({ q, qErr });

      if (qErr) {
        // eslint-disable-next-line no-console
        console.error('Polling: failed to fetch queue row:', qErr);
        return { q: null, qErr };
      }

      if (q) {
        const allowedStatuses = ['pending', 'preparing', 'cooking', 'ready', 'served'] as const;
        const s = q.status as any;
        if (s && (allowedStatuses as readonly string[]).includes(s)) {
          setOrderStatus(s as typeof allowedStatuses[number]);
        }
        if (q.queue_number) setQueueNumber(q.queue_number);
      }

      return { q, qErr };
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Polling error fetching queue:', err);
      setLastPollResult({ q: null, qErr: err });
      return { q: null, qErr: err };
    }
  };

  useEffect(() => {
    if (!sessionId) return;
    let mounted = true;
    // initial fetch
    fetchQueueNow();
    const id = setInterval(() => {
      if (mounted) fetchQueueNow();
    }, 5000);

    return () => {
      mounted = false;
      clearInterval(id);
      // nothing diagnostic to clean up
    };
  }, [sessionId]);

  const statusSteps = [
    { id: 'pending', icon: '📋', label: 'Pending' },
    { id: 'preparing', icon: '🍳', label: 'Preparing' },
    { id: 'cooking', icon: '👨‍🍳', label: 'Cooking' },
    { id: 'ready', icon: '✅', label: 'Ready' },
    { id: 'served', icon: '🍽️', label: 'Served' },
  ];

  const currentStepIndex = statusSteps.findIndex((step) => step.id === orderStatus);
  const progressWidthClasses = ['w-0', 'w-1/4', 'w-1/2', 'w-3/4', 'w-full'];
  const progressWidthClass = progressWidthClasses[Math.max(0, Math.min(progressWidthClasses.length - 1, currentStepIndex))];

  return (
    <StepContainer stepNumber={5} title="Order Status" titleTh="สถานะการสั่ง">
      <div className="space-y-8">
        {/* Connection Status */}
        <div className="text-center text-sm text-[#718096]">
          {sessionId ? (
            <span className="text-[#48bb78]">\u25cf Live updates active</span>
          ) : (
            <span className="text-[#f56565]">\u25cf Not connected to a session</span>
          )}
          <div className="mt-1">
            {realtimeActive ? (
              <span className="text-[#48bb78] text-xs">Realtime connected</span>
            ) : (
              <span className="text-[#718096] text-xs">Realtime inactive (using polling)</span>
            )}
          </div>
        </div>

        {/* Status Tracker */}
        <div className="flex justify-between items-center relative px-4">
          {/* Progress Line */}
          <div className="absolute left-0 right-0 h-1 bg-[#e2e8f0] top-1/2 -translate-y-1/2 -z-10">
            <div className={`h-full bg-[#48bb78] transition-all duration-500 ${progressWidthClass}`} />
          </div>

          {statusSteps.map((step, index) => (
            <div key={step.id} className="flex flex-col items-center relative">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all duration-300 ${
                  index <= currentStepIndex
                    ? 'bg-[#48bb78] shadow-lg scale-110'
                    : 'bg-[#e2e8f0]'
                }`}
              >
                {step.icon}
              </div>
              <span
                className={`mt-3 font-semibold text-sm transition-colors ${
                  index <= currentStepIndex ? 'text-[#48bb78]' : 'text-[#a0aec0]'
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Queue Number */}
        <div className="text-center">
          <p className="text-[#718096] mb-2">Queue Number</p>
          <div className="inline-block bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white px-8 py-4 rounded-2xl text-3xl font-bold shadow-xl">
            {queueNumber || 'A01'}
          </div>
        </div>

        {/* Status Message */}
        <div className="bg-[#f7fafc] p-6 rounded-xl text-center">
          {orderStatus === 'pending' && (
            <p className="text-[#718096]">Your order has been received and is being reviewed.</p>
          )}
          {orderStatus === 'preparing' && (
            <p className="text-[#718096]">
              The kitchen is preparing your ingredients and getting ready to cook.
            </p>
          )}
          {orderStatus === 'cooking' && (
            <p className="text-[#718096]">Your delicious food is being cooked right now!</p>
          )}
          {orderStatus === 'ready' && (
            <p className="text-[#48bb78] font-semibold text-lg">
              🎉 Your order is ready! Please wait for our staff to serve you.
            </p>
          )}
          {orderStatus === 'served' && (
            <p className="text-[#48bb78] font-semibold text-lg">
              ✨ Enjoy your meal! Thank you for dining with us.
            </p>
          )}
        </div>

        {/* Debug panel removed for production customer view */}
      </div>
    </StepContainer>
  );
};

export default OrderStatus;
