import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import TableSelection from '@/components/customer/TableSelection';
import AvatarCreation from '@/components/customer/AvatarCreation';
import MenuBrowser from '@/components/customer/MenuBrowser';
import Cart from '@/components/customer/Cart';
import Checkout from '@/components/customer/Checkout';
import OrderStatus from '@/components/customer/OrderStatus';
import { useAppContext } from '@/contexts/AppContext';

type CustomerStep = 'table' | 'avatar' | 'menu' | 'checkout' | 'status';

const Customer = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<CustomerStep>('table');
  const { cart, resetApp } = useAppContext();

  const handleBack = () => {
    const stepOrder: CustomerStep[] = ['table', 'avatar', 'menu', 'checkout', 'status'];
    const currentIndex = stepOrder.indexOf(currentStep);
    
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    } else {
      resetApp();
      navigate('/');
    }
  };

  return (
    <div className="app-bg min-h-screen">
      <Header
        title="Digital Menu"
        onBack={handleBack}
        showLanguageToggle={true}
      />

      <div className="max-w-[1200px] mx-auto px-5 py-[30px] min-h-[calc(100vh-80px)]">
        {currentStep === 'table' && (
          <TableSelection onNext={() => setCurrentStep('avatar')} />
        )}

        {currentStep === 'avatar' && (
          <AvatarCreation onNext={() => setCurrentStep('menu')} />
        )}

        {currentStep === 'menu' && (
          <>
            <MenuBrowser />
            {cart.length > 0 && <Cart onCheckout={() => setCurrentStep('checkout')} />}
          </>
        )}

        {currentStep === 'checkout' && (
          <Checkout onComplete={() => setCurrentStep('status')} />
        )}

        {currentStep === 'status' && <OrderStatus />}
      </div>
    </div>
  );
};

export default Customer;
