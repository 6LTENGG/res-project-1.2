import { ReactNode } from 'react';
import { useAppContext } from '@/contexts/AppContext';

interface StepContainerProps {
  stepNumber: number;
  title: string;
  titleTh?: string;
  children: ReactNode;
}

const StepContainer = ({ stepNumber, title, titleTh, children }: StepContainerProps) => {
  const { language } = useAppContext();
  const displayTitle = language === 'th' && titleTh ? titleTh : title;

  return (
    <div className="glass-card p-[30px] mb-5">
      <h2 className="text-[1.8rem] font-bold text-[#121212] mb-5 flex items-center gap-4">
        <div className="bg-gradient-to-br from-[#35d90c] to-[#35d90c] text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
          {stepNumber}
        </div>
        <span>{displayTitle}</span>
      </h2>
      {children}
    </div>
  );
};

export default StepContainer;
