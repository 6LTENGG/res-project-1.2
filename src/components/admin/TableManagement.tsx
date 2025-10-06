import { useState, useEffect, useCallback } from 'react';
import { restaurantAPI } from '@/utils/api';
import { useAppContext } from '@/contexts/AppContext';
import { useRealtimeSubscription } from '@/hooks/useSocket';
import { Table } from '@/types';
import { toast } from 'sonner';

const TableManagement = () => {
  const { adminToken } = useAppContext();
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    loadTables();
  }, []);

  // Real-time subscription for table updates
  const handleTableUpdate = useCallback((payload: any) => {
    if (payload.eventType === 'UPDATE') {
      setTables((prev) =>
        prev.map((table) =>
          table.id === payload.new.id
            ? { ...table, status: payload.new.status, session_id: payload.new.session_id }
            : table
        )
      );
    }
  }, []);

  useRealtimeSubscription('tables', handleTableUpdate);

  const loadTables = async () => {
    try {
      const response = await restaurantAPI.tables.getAll();
      if (response.success && response.data) {
        setTables(response.data);
      }
    } catch (error) {
      console.error('Error loading tables:', error);
    }
  };

  const updateTableStatus = async (tableId: number, newStatus: string) => {
    if (!adminToken) {
      toast.error('Admin authentication required');
      return;
    }

    try {
      const response = await restaurantAPI.tables.updateStatus(tableId, newStatus, adminToken);
      if (response.success) {
        setTables((prev) =>
          prev.map((table) => (table.id === tableId ? { ...table, status: newStatus as any } : table))
        );
        toast.success('Table status updated');
      }
    } catch (error) {
      console.error('Error updating table status:', error);
      toast.error('Failed to update table status');
    }
  };

  const statusColors: Record<string, string> = {
    available: 'bg-[#c6f6d5] text-[#22543d] border-[#9ae6b4]',
    occupied: 'bg-[#fed7d7] text-[#c53030] border-[#fc8181]',
    reserved: 'bg-[#feebc8] text-[#c05621] border-[#fbd38d]',
  };

  const statusCount = tables.reduce(
    (acc, table) => {
      acc[table.status] = (acc[table.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-[#2d3748]">Table Management</h3>

      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-[#718096] text-sm">Available</div>
          <div className="text-3xl font-bold text-[#22543d] mt-2">
            {statusCount.available || 0}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <div className="text-3xl mb-2">🍽️</div>
          <div className="text-[#718096] text-sm">Occupied</div>
          <div className="text-3xl font-bold text-[#c53030] mt-2">
            {statusCount.occupied || 0}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <div className="text-3xl mb-2">📅</div>
          <div className="text-[#718096] text-sm">Reserved</div>
          <div className="text-3xl font-bold text-[#c05621] mt-2">
            {statusCount.reserved || 0}
          </div>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tables.map((table) => (
          <div
            key={table.id}
            className={`bg-white rounded-2xl p-6 shadow-lg border-2 ${
              statusColors[table.status] || statusColors.available
            }`}
          >
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">🍽️</div>
              <div className="text-xl font-bold">{table.table_number}</div>
              <div className="text-sm text-[#718096] mt-1">{table.capacity} seats</div>
            </div>

            <select
              value={table.status}
              onChange={(e) => updateTableStatus(table.id, e.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e2e8f0] rounded-lg text-sm font-semibold cursor-pointer focus:outline-none focus:border-[#667eea]"
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
            </select>

            {table.session_id && (
              <div className="mt-2 text-xs text-center text-[#718096]">
                Session: #{table.session_id}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableManagement;
