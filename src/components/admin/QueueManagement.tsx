import { useState, useEffect, useCallback } from 'react';
import { useRealtimeSubscription } from '@/hooks/useSocket';
import { restaurantAPI } from '@/utils/api';
import { useAppContext } from '@/contexts/AppContext';
import { QueueEntry } from '@/types';
import { toast } from 'sonner';

const QueueManagement = () => {
  const { adminToken } = useAppContext();
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<QueueEntry | null>(null);

  const loadQueue = async () => {
    if (!adminToken) return;

    try {
      const response = await restaurantAPI.admin.getQueue(adminToken);
      if (response.success && response.data) {
        setQueue(response.data);
      }
    } catch (error) {
      console.error('Error loading queue:', error);
    }
  };

  useEffect(() => {
    loadQueue();
  }, [adminToken]);

  // Real-time subscription for queue updates
  const handleQueueUpdate = useCallback((payload: any) => {
    if (payload.eventType === 'INSERT') {
      toast.success(`New Order - Table ${payload.new.table_number}`);
      loadQueue();
    } else if (payload.eventType === 'UPDATE') {
      setQueue((prev) =>
        prev.map((entry) =>
          entry.id === payload.new.id ? { ...entry, status: payload.new.status } : entry
        )
      );
    }
  }, []);

  useRealtimeSubscription('queue', handleQueueUpdate);

  const updateOrderStatus = async (entryId: number, newStatus: string) => {
    if (!adminToken) return;

    try {
      const response = await restaurantAPI.admin.updateOrderStatus(entryId, newStatus, adminToken);
      if (response.success) {
        setQueue((prev) =>
          prev.map((entry) => (entry.id === entryId ? { ...entry, status: newStatus as any } : entry))
        );
        toast.success('Order status updated');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-[#feebc8] text-[#c05621]',
    preparing: 'bg-[#bee3f8] text-[#2c5282]',
    cooking: 'bg-[#fed7d7] text-[#c53030]',
    ready: 'bg-[#c6f6d5] text-[#22543d]',
    served: 'bg-[#e2e8f0] text-[#4a5568]',
  };

  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-[#2d3748] mb-4">Current Queue</h3>

      {queue.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-lg">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-[#718096]">No orders in queue</p>
        </div>
      ) : (
        queue.map((entry) => (
          <div
            key={entry.id}
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer"
            onClick={() => setSelectedEntry(entry)}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-xl font-bold text-[#2d3748]">
                  Queue {entry.queue_number} - Table {entry.table_number}
                </h4>
                <p className="text-[#718096] text-sm">
                  {entry.people_count} people • {entry.avatars?.length || 0} ordering
                </p>
              </div>
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  statusColors[entry.status] || statusColors.pending
                }`}
              >
                {entry.status}
              </span>
            </div>

            {/* Avatars */}
            {entry.avatars && entry.avatars.length > 0 && (
              <div className="flex gap-2 mb-4 flex-wrap">
                {entry.avatars.map((avatar, idx) => (
                  <div
                    key={idx}
                    className="bg-[#f7fafc] px-3 py-2 rounded-lg text-sm flex items-center gap-2"
                  >
                    <span className="text-xl">{avatar.animal}</span>
                    <span className="font-semibold">{avatar.nickname}</span>
                    <span className="text-[#718096]">({avatar.paymentMethod})</span>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Status Change */}
            <div className="flex gap-2 flex-wrap">
              {['pending', 'preparing', 'cooking', 'ready', 'served'].map((status) => (
                <button
                  key={status}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateOrderStatus(entry.id, status);
                  }}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    entry.status === status
                      ? 'bg-[#667eea] text-white'
                      : 'bg-[#edf2f7] text-[#718096] hover:bg-[#e2e8f0]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Detail Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-5"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold mb-4">
              Order {selectedEntry.queue_number} Details
            </h3>
            <p className="text-[#718096] mb-6">
              Table {selectedEntry.table_number} • {selectedEntry.people_count} people
            </p>

            {selectedEntry.orders && selectedEntry.orders.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-bold text-lg">Order Items:</h4>
                {selectedEntry.orders.map((order, idx) => (
                  <div key={idx} className="bg-[#f7fafc] p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-semibold">{order.item_name}</div>
                        <div className="text-sm text-[#718096]">
                          by {order.avatar_nickname} • Qty: {order.quantity}
                        </div>
                      </div>
                      <div className="font-bold text-[#667eea]">
                        ฿{order.price_at_order_time * order.quantity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedEntry(null)}
              className="mt-6 w-full py-3 bg-[#e2e8f0] hover:bg-[#cbd5e0] rounded-xl font-semibold transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueManagement;
