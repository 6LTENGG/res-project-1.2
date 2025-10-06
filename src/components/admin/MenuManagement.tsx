import { useState, useEffect } from 'react';
import { restaurantAPI } from '@/utils/api';
import { mockMenuData } from '@/utils/mockData';
import { useAppContext } from '@/contexts/AppContext';
import { MenuItem } from '@/types';
import { toast } from 'sonner';
import { Pencil, Trash2, Plus } from 'lucide-react';

const MenuManagement = () => {
  const { adminToken, menuData, setMenuData } = useAppContext();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formData, setFormData] = useState({
    name_en: '',
    name_th: '',
    description_en: '',
    description_th: '',
    price: 0,
    category: 'mains',
    icon: '🍜',
    is_spicy: false,
    is_vegetarian: false,
    is_popular: false,
    is_available: true,
  });

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const response = await restaurantAPI.menu.getAll();
      if (response.success && response.data) {
        setMenuData(response.data);
      } else {
        setMenuData(mockMenuData);
      }
    } catch (error) {
      console.error('Error loading menu:', error);
      setMenuData(mockMenuData);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminToken) {
      toast.error('Admin authentication required');
      return;
    }

    try {
      if (editingItem) {
        const response = await restaurantAPI.menu.update(editingItem.id, formData, adminToken);
        if (response.success) {
          toast.success('Menu item updated');
          loadMenu();
        }
      } else {
        const response = await restaurantAPI.menu.create(formData, adminToken);
        if (response.success) {
          toast.success('Menu item added');
          loadMenu();
        }
      }

      resetForm();
    } catch (error) {
      console.error('Error saving menu item:', error);
      toast.error('Failed to save menu item');
    }
  };

  const handleDelete = async (itemId: number) => {
    if (!adminToken) return;
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await restaurantAPI.menu.delete(itemId, adminToken);
      if (response.success) {
        toast.success('Menu item deleted');
        loadMenu();
      }
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast.error('Failed to delete menu item');
    }
  };

  const startEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name_en: item.name_en,
      name_th: item.name_th,
      description_en: item.description_en || '',
      description_th: item.description_th || '',
      price: item.price,
      category: item.category,
      icon: item.icon,
      is_spicy: item.is_spicy || false,
      is_vegetarian: item.is_vegetarian || false,
      is_popular: item.is_popular || false,
      is_available: item.is_available !== false,
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditingItem(null);
    setFormData({
      name_en: '',
      name_th: '',
      description_en: '',
      description_th: '',
      price: 0,
      category: 'mains',
      icon: '🍜',
      is_spicy: false,
      is_vegetarian: false,
      is_popular: false,
      is_available: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-[#2d3748]">Menu Items</h3>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-6 py-3 bg-gradient-to-br from-[#48bb78] to-[#38a169] text-white font-bold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add New Item
        </button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h4 className="text-xl font-bold mb-4">
            {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
          </h4>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Name (English)</label>
              <input
                type="text"
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                value={formData.name_en}
                onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Name (Thai)</label>
              <input
                type="text"
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                value={formData.name_th}
                onChange={(e) => setFormData({ ...formData, name_th: e.target.value })}
                required
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-semibold mb-2">Description (English)</label>
              <textarea
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                rows={2}
                value={formData.description_en}
                onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Price (฿)</label>
              <input
                type="number"
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Category</label>
              <select
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="appetizers">Appetizers</option>
                <option value="mains">Main Course</option>
                <option value="desserts">Desserts</option>
                <option value="drinks">Drinks</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Icon</label>
              <input
                type="text"
                className="w-full px-4 py-2 border-2 border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#667eea]"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="🍜"
              />
            </div>

            <div className="col-span-2 flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_spicy}
                  onChange={(e) => setFormData({ ...formData, is_spicy: e.target.checked })}
                />
                <span>Spicy</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_vegetarian}
                  onChange={(e) => setFormData({ ...formData, is_vegetarian: e.target.checked })}
                />
                <span>Vegetarian</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_popular}
                  onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
                />
                <span>Popular</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_available}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                />
                <span>Available</span>
              </label>
            </div>

            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-bold rounded-xl hover:shadow-lg transition-all"
              >
                {editingItem ? 'Update' : 'Add'} Item
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-[#e2e8f0] text-[#718096] font-bold rounded-xl hover:bg-[#cbd5e0] transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Menu List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuData.map((item) => (
          <div key={item.id} className="bg-white rounded-xl p-5 shadow-lg">
            <div className="flex justify-between items-start mb-3">
              <div className="text-4xl">{item.icon}</div>
              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(item)}
                  className="p-2 bg-[#bee3f8] text-[#2c5282] rounded-lg hover:bg-[#90cdf4] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 bg-[#fed7d7] text-[#c53030] rounded-lg hover:bg-[#fc8181] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h4 className="font-bold text-[#2d3748] mb-1">{item.name_en}</h4>
            <p className="text-sm text-[#718096] mb-2">{item.name_th}</p>
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-[#667eea]">฿{item.price}</span>
              <span className="text-xs text-[#718096]">{item.category}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuManagement;
