import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import { ArrowLeft } from 'lucide-react';

interface HeaderProps {
  showLanguageToggle?: boolean;
  title: string;
  onBack?: () => void;
}

const Header = ({ showLanguageToggle = true, title, onBack }: HeaderProps) => {
  const navigate = useNavigate();
  const { language, setLanguage } = useAppContext();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="glass-header sticky top-0 z-[100] py-5">
      <div className="max-w-[1200px] mx-auto flex justify-between items-center px-5">
        <button
          onClick={handleBack}
          className="text-[#4a5568] border-none px-5 py-2.5 rounded-lg cursor-pointer font-semibold transition-all duration-300 bg-transparent hover:bg-[#cbd5e0] hover:translate-x-[-2px]"
        >
          <ArrowLeft className="inline mr-2 w-4 h-4" />
          Back
        </button>
        <h1 className="text-[1.8rem] font-semibold text-[#0e0e0e]">{title}</h1>
        {showLanguageToggle && (
          <div className="flex gap-[5px] bg-[#edf2f7] p-[5px] rounded-lg">
            <button
              onClick={() => setLanguage('en')}
              className={`px-[15px] py-2 border-none rounded-[5px] cursor-pointer font-semibold transition-all duration-300 ${
                language === 'en' ? 'bg-white shadow-[0_2px_5px_rgba(0,0,0,0.1)]' : 'bg-transparent'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('th')}
              className={`px-[15px] py-2 border-none rounded-[5px] cursor-pointer font-semibold transition-all duration-300 ${
                language === 'th' ? 'bg-white shadow-[0_2px_5px_rgba(0,0,0,0.1)]' : 'bg-transparent'
              }`}
            >
              TH
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
