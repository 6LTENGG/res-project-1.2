import { useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { restaurantAPI } from '@/utils/api';
import { toast } from 'sonner';
import StepContainer from '../StepContainer';

interface AvatarCreationProps {
  onNext: () => void;
}

const animalAvatars = ['🧑', '👩', '👨', '👧', '👦', '👵', '👴', '👩‍🦰', '👨‍🦰', '🧔'];

const AvatarCreation = ({ onNext }: AvatarCreationProps) => {
  const { peopleCount, avatars, setAvatars, tableId, sessionId, setSessionId } = useAppContext();

  useEffect(() => {
    // Initialize avatars based on people count
    if (avatars.length === 0) {
      const newAvatars = Array.from({ length: peopleCount }, (_, i) => ({
        id: i,
        animal: animalAvatars[i % animalAvatars.length],
        nickname: `Person ${i + 1}`,
        isOrdering: true,
        paymentMethod: 'cash' as const,
      }));
      setAvatars(newAvatars);
    }
  }, [peopleCount, avatars.length, setAvatars]);

  const cycleAnimal = (index: number) => {
    const newAvatars = [...avatars];
    const currentIndex = animalAvatars.indexOf(newAvatars[index].animal);
    const nextIndex = (currentIndex + 1) % animalAvatars.length;
    newAvatars[index].animal = animalAvatars[nextIndex];
    setAvatars(newAvatars);
  };

  const updateNickname = (index: number, nickname: string) => {
    const newAvatars = [...avatars];
    newAvatars[index].nickname = nickname.trim() || `Person ${index + 1}`;
    setAvatars(newAvatars);
  };

  const toggleOrdering = (index: number) => {
    const newAvatars = [...avatars];
    newAvatars[index].isOrdering = !newAvatars[index].isOrdering;
    setAvatars(newAvatars);
  };

  const handleNext = async () => {
    // Validate at least one person is ordering
    const orderingCount = avatars.filter(a => a.isOrdering).length;
    if (orderingCount === 0) {
      toast.error('At least one person must be ordering');
      return;
    }

    // Create session with avatars
    if (tableId && !sessionId) {
      try {
        const response = await restaurantAPI.sessions.create({
          tableId,
          peopleCount,
          avatars,
        });

        if (response.success && response.data) {
          // API returns { session, avatars }
          const session = response.data.session;
          const insertedAvatars = response.data.avatars;

          if (session?.id) {
            setSessionId(session.id);
            console.log('Session created:', session.id);
          }

          // Replace local avatars with DB avatars (so avatar ids match DB for orders)
          if (Array.isArray(insertedAvatars) && insertedAvatars.length > 0) {
            setAvatars(
              insertedAvatars.map((a: any) => ({
                id: a.id,
                animal: a.animal_icon,
                nickname: a.nickname,
                isOrdering: a.is_ordering,
                paymentMethod: a.payment_method,
              }))
            );
          }
        }
      } catch (error) {
        console.error('Error creating session:', error);
        // Continue anyway in offline mode
      }
    }

    toast.success('Avatars created!');
    onNext();
  };

  return (
    <StepContainer stepNumber={2} title="Create Your Avatars" titleTh="สร้างตัวละครของคุณ">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-5">
        {avatars.map((avatar, index) => (
          <div
            key={index}
            className="bg-[#f7fafc] border-2 border-[#e2e8f0] rounded-xl p-5 text-center"
          >
            <div
              className="text-5xl mb-4 cursor-pointer transition-transform duration-300 hover:scale-110"
              onClick={() => cycleAnimal(index)}
              title="Click to change avatar"
            >
              {avatar.animal}
            </div>
            <input
              type="text"
              className="w-full px-2.5 py-2.5 border border-[#e2e8f0] rounded-lg text-base text-center mb-2.5"
              placeholder="Nickname"
              value={avatar.nickname}
              onChange={(e) => updateNickname(index, e.target.value)}
            />
            <label className="flex items-center justify-center gap-2 mt-2.5">
              <input
                type="checkbox"
                checked={avatar.isOrdering}
                onChange={() => toggleOrdering(index)}
              />
              <span className="text-sm">Will order food</span>
            </label>
          </div>
        ))}
      </div>

      <button
        onClick={handleNext}
        className="w-full px-[30px] py-4 border-none rounded-xl text-lg font-semibold cursor-pointer transition-all duration-300 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg hover:shadow-xl hover:translate-y-[-2px]"
      >
        Start Ordering
      </button>
    </StepContainer>
  );
};

export default AvatarCreation;
