import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import { CityWalkModal } from './components/CityWalkModal';

export const CityWalkIslandPage: React.FC = () => {
  const navigate = useNavigate();
  useThemeStore((s) => s.activeWorldId);
  return <CityWalkModal isOpen={true} onClose={() => navigate('/')} onEnterEatWhat={() => navigate('/eat')} />;
};

export default CityWalkIslandPage;
