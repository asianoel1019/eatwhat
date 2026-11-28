import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { useThemeStore } from '@/stores/useThemeStore';

export const App: React.FC = () => {
  const syncRemoteSeasonTheme = useThemeStore((s) => s.syncRemoteSeasonTheme);

  useEffect(() => {
    syncRemoteSeasonTheme();
  }, [syncRemoteSeasonTheme]);

  return <RouterProvider router={router} />;
};

export default App;
