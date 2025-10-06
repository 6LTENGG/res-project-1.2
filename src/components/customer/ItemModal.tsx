import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { MenuItem } from '@/types';
import { X } from 'lucide-react';

interface ItemModalProps {
  item: MenuItem;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, customizations: any, avatarId: number) => void;
}

const proteinIcons: Record<string, string> = {
  Original: '🍽️',
  Chicken: '🐔',
  Pork: '🐷',
  Beef: '🐮',
  Vegetarian: '🥬',
  Seafood: '🦐',
};

const spicyLevels = ['No Spicy', 'Mild', 'Medium', 'Hot', 'Extra Hot'];
const proteinOptions = ['Original', 'Chicken', 'Pork', 'Beef', 'Vegetarian', 'Seafood'];

const ItemModal = ({ item, onClose, onAddToCart }: ItemModalProps) => {
  const { language, avatars } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  const [spicyLevel, setSpicyLevel] = useState(0);
  const [protein, setProtein] = useState('Original');
  const [notes, setNotes] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState<number | null>(null);

  const orderingAvatars = avatars.filter(a => a.isOrdering);
  const name = language === 'th' ? item.name_th : item.name_en;
  const description = language === 'th' ? item.description_th : item.description_en;

  const handleAdd = () => {
    if (selectedAvatarId === null) {
      alert('Please select who is ordering this item');
      return;
    }

    const customizations = {
      spicyLevel,
      protein,
      notes,
    };

    onAddToCart(item, quantity, customizations, selectedAvatarId);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-5"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#718096] hover:text-[#2d3748] transition-colors"
          aria-label={`Close ${name} dialog`}
          title={`Close ${name}`}
        >
          <X className="w-6 h-6" />
        </button>

        <h3 className="text-2xl font-bold mb-4">
          {item.icon} {name}
        </h3>
        <p className="text-[#718096] mb-5">{description}</p>
        <p className="text-[1.3rem] font-bold text-[#667eea] mb-6">Base Price: ฿{item.price}</p>

        {/* Assign to Avatar */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3">👤 Who is ordering this?</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {orderingAvatars.map((avatar) => (
              <button
                key={avatar.id}
                onClick={() => setSelectedAvatarId(avatar.id)}
                className={`p-4 rounded-xl text-center transition-all duration-300 ${
                  selectedAvatarId === avatar.id
                    ? 'bg-[#667eea] text-white shadow-lg scale-105'
                    : 'bg-[#edf2f7] hover:bg-[#e2e8f0]'
                }`}
              >
                <div className="text-3xl mb-1">{avatar.animal}</div>
                <small className="text-xs">{avatar.nickname}</small>
              </button>
            ))}
          </div>
        </div>

        {/* Spicy Level */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3">🌶️ Spicy Level</h4>
          <div className="grid grid-cols-5 gap-2">
            {spicyLevels.map((level, index) => (
              <button
                key={index}
                onClick={() => setSpicyLevel(index)}
                className={`p-3 rounded-xl text-center transition-all duration-300 ${
                  spicyLevel === index
                    ? 'bg-[#667eea] text-white shadow-lg'
                    : 'bg-[#edf2f7] hover:bg-[#e2e8f0]'
                }`}
              >
                <div className="text-xl mb-1">{'🌶️'.repeat(index)}</div>
                <small className="text-xs">{level}</small>
              </button>
            ))}
          </div>
        </div>

        {/* Protein Choice */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3">🥩 Protein Choice</h4>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {proteinOptions.map((option) => (
              <button
                key={option}
                onClick={() => setProtein(option)}
                className={`p-3 rounded-xl text-center transition-all duration-300 ${
                  protein === option
                    ? 'bg-[#667eea] text-white shadow-lg'
                    : 'bg-[#edf2f7] hover:bg-[#e2e8f0]'
                }`}
              >
                <div className="text-xl mb-1">{proteinIcons[option]}</div>
                <small className="text-xs">{option}</small>
              </button>
            ))}
          </div>
        </div>

        {/* Special Instructions */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3">📝 Special Instructions</h4>
          <textarea
            className="w-full px-4 py-3 border-2 border-[#e2e8f0] rounded-xl resize-none focus:outline-none focus:border-[#667eea]"
            rows={3}
            placeholder="Any special requests?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Quantity */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3">Quantity</h4>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 bg-[#667eea] text-white rounded-full font-bold hover:bg-[#5a67d8]"
            >
              -
            </button>
            <span className="text-2xl font-bold min-w-[60px] text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 bg-[#667eea] text-white rounded-full font-bold hover:bg-[#5a67d8]"
            >
              +
            </button>
          </div>
        </div>

        <button
          onClick={handleAdd}
          className="w-full py-4 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-bold rounded-xl text-lg shadow-lg hover:shadow-xl transition-all"
        >
          Add to Cart - ฿{item.price * quantity}
        </button>
      </div>
    </div>
  );
};

export default ItemModal;
