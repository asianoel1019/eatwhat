import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import { DateModal } from './components/DateModal';

export const DateIslandPage: React.FC = () => {
  const navigate = useNavigate();
  useThemeStore((s) => s.activeWorldId);
  return <DateModal isOpen={true} onClose={() => navigate('/')} onEnterEatWhat={() => navigate('/eat')} />;
};

export default DateIslandPage;
