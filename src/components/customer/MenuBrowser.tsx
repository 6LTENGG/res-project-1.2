import { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { restaurantAPI } from '@/utils/api';
import { mockMenuData } from '@/utils/mockData';
import { MenuItem } from '@/types';
import ItemModal from './ItemModal';
import { toast } from 'sonner';

const MenuBrowser = () => {
  const { menuData, setMenuData, avatars, cart, setCart } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const response = await restaurantAPI.menu.getAll();
        if (response.success && Array.isArray(response.data) && response.data.length > 0) {
          setMenuData(response.data);
        } else {
          // fallback to mock data
          setMenuData(mockMenuData);
        }
      } catch (err) {
        console.error('Error loading menu:', err);
        setMenuData(mockMenuData);
      } finally {
        setLoading(false);
      }
    };

    // Only load if menuData is empty
    if (!menuData || menuData.length === 0) {
      loadMenu();
    } else {
      setLoading(false);
    }
  }, [menuData, setMenuData]);

  const categories = useMemo(() => {
    return Array.from(new Set((menuData || []).map((m) => m.category))).filter(Boolean);
  }, [menuData]);

  const openItem = (item: MenuItem) => {
    setSelectedItem(item);
  };

  const closeModal = () => setSelectedItem(null);

  const handleAddToCart = (
    item: MenuItem,
    quantity: number,
    customizations: any,
    avatarId: number
  ) => {
    const orderingAvatar = avatars.find((a) => a.id === avatarId) || avatars[0];
    if (!orderingAvatar) {
      toast.error('No avatar available to assign this item');
      return;
    }

    const cartId = Date.now() + Math.floor(Math.random() * 1000);
    const newCartItem = {
      cartId,
      menuItemId: item.id,
      avatarId: orderingAvatar.id,
      avatarNickname: orderingAvatar.nickname,
      avatarIcon: orderingAvatar.animal,
      name: item.name_en,
      price: item.price,
      quantity,
      spicyLevel: customizations.spicyLevel ?? 0,
      protein: customizations.protein ?? 'Original',
      notes: customizations.notes ?? '',
      customizations,
    };

    setCart([...cart, newCartItem]);
    toast.success('Item added to cart');
    closeModal();
  };

  if (loading) {
    return <div className="text-center py-10">Loading menu...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-2xl font-bold">Menu</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(menuData || []).map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#e2e8f0] rounded-2xl p-5 cursor-pointer hover:shadow-lg transition-all"
            onClick={() => openItem(item)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-3xl">{item.icon}</div>
              <div className="text-right">
                <div className="font-semibold">฿{item.price}</div>
                <div className="text-xs text-[#718096]">{item.category}</div>
              </div>
            </div>
            <div className="font-semibold text-lg mb-1">{item.name_en}</div>
            <div className="text-sm text-[#718096]">{item.description_en}</div>
          </div>
        ))}
      </div>

      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={closeModal}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};

export default MenuBrowser;
