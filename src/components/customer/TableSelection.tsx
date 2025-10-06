import { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { restaurantAPI } from '@/utils/api';
import { mockTables } from '@/utils/mockData';
import { Table } from '@/types';
import { toast } from 'sonner';
import StepContainer from '../StepContainer';

interface TableSelectionProps {
  onNext: () => void;
}

const TableSelection = ({ onNext }: TableSelectionProps) => {
  const { setTableId, setTableNumber, setPeopleCount, peopleCount } = useAppContext();
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const response = await restaurantAPI.tables.getAll();
      if (response.success && response.data) {
        setTables(response.data);
      } else {
        // Fallback to mock data
        setTables(mockTables);
      }
    } catch (error) {
      console.error('Error loading tables:', error);
      setTables(mockTables);
    } finally {
      setLoading(false);
    }
  };

  const handleTableSelect = (table: Table) => {
    if (table.status !== 'available') {
      toast.error('This table is not available');
      return;
    }
    setSelectedTable(table);
  };

  const handleConfirm = async () => {
    if (!selectedTable) {
      toast.error('Please select a table');
      return;
    }

    if (peopleCount < 1) {
      toast.error('Please select number of people');
      return;
    }

    try {
      const response = await restaurantAPI.tables.select(selectedTable.id, peopleCount);
      if (response.success && response.data) {
        setTableId(response.data.tableId || selectedTable.id);
        setTableNumber(response.data.tableNumber || selectedTable.table_number);
        toast.success(`Table ${selectedTable.table_number} reserved!`);
        onNext();
      } else {
        // Offline mode fallback
        setTableId(selectedTable.id);
        setTableNumber(selectedTable.table_number);
        toast.success(`Table ${selectedTable.table_number} selected (offline mode)`);
        onNext();
      }
    } catch (error) {
      console.error('Error selecting table:', error);
      // Offline mode fallback
      setTableId(selectedTable.id);
      setTableNumber(selectedTable.table_number);
      toast.success(`Table ${selectedTable.table_number} selected (offline mode)`);
      onNext();
    }
  };

  return (
    <StepContainer stepNumber={1} title="Select Table & Group Size" titleTh="เลือกโต๊ะและจำนวนคน">
      <div className="space-y-6">
        {/* People Count */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Number of People</h3>
          <div className="flex items-center justify-center gap-5">
            <button
              onClick={() => setPeopleCount(Math.max(1, peopleCount - 1))}
              className="bg-[#667eea] text-white border-none w-10 h-10 rounded-full text-xl font-bold cursor-pointer transition-all duration-300 hover:bg-[#5a67d8] hover:scale-110"
            >
              -
            </button>
            <span className="text-[2rem] font-bold text-[#2d3748] min-w-[60px] text-center">
              {peopleCount}
            </span>
            <button
              onClick={() => setPeopleCount(Math.min(10, peopleCount + 1))}
              className="bg-[#667eea] text-white border-none w-10 h-10 rounded-full text-xl font-bold cursor-pointer transition-all duration-300 hover:bg-[#5a67d8] hover:scale-110"
            >
              +
            </button>
          </div>
        </div>

        {/* Table Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Table</h3>
          {loading ? (
            <div className="text-center py-10">Loading tables...</div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tables.map((table) => (
                <button
                  key={table.id}
                  onClick={() => handleTableSelect(table)}
                  disabled={table.status !== 'available'}
                  className={`p-6 rounded-xl text-center font-semibold text-lg transition-all duration-300 ${
                    selectedTable?.id === table.id
                      ? 'bg-[#667eea] text-white shadow-lg scale-105'
                      : table.status === 'available'
                      ? 'bg-white text-[#2d3748] hover:bg-[#edf2f7] hover:scale-105'
                      : 'bg-[#e2e8f0] text-[#a0aec0] cursor-not-allowed'
                  }`}
                >
                  <div className="text-2xl mb-2">🍽️</div>
                  <div>{table.table_number}</div>
                  <div className="text-xs mt-1">
                    {table.status === 'available' ? `${table.capacity} seats` : 'Occupied'}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleConfirm}
          disabled={!selectedTable}
          className="w-full px-[30px] py-4 border-none rounded-xl text-lg font-semibold cursor-pointer transition-all duration-300 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg hover:shadow-xl hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Confirm Selection
        </button>
      </div>
    </StepContainer>
  );
};

export default TableSelection;
