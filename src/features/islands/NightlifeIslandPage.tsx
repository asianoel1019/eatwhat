import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import { NightlifeModal } from './components/NightlifeModal';

export const NightlifeIslandPage: React.FC = () => {
  const navigate = useNavigate();
  useThemeStore((s) => s.activeWorldId);
  return <NightlifeModal isOpen={true} onClose={() => navigate('/')} onEnterEatWhat={() => navigate('/eat')} />;
};

export default NightlifeIslandPage;
