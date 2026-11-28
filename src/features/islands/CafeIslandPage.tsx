import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';
import { CafeHoppingModal } from './components/CafeHoppingModal';

export const CafeIslandPage: React.FC = () => {
  const navigate = useNavigate();
  // 訂閱 activeWorldId 確保遠端皮膚載入完成時同步重繪
  useThemeStore((s) => s.activeWorldId);
  return <CafeHoppingModal isOpen={true} onClose={() => navigate('/')} onEnterEatWhat={() => navigate('/eat')} />;
};

export default CafeIslandPage;
