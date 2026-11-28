import React, { Suspense, lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import { EatWhatLayout } from '@/app/layouts/EatWhatLayout';
import { SkeletonCard } from '@/shared/ui/SkeletonCard';

// 全面 Route-based Code Splitting：四大島嶼與其 100-200KB 路線資料各自獨立成懶載入 Chunk！
const PortalPage = lazy(() => import('@/features/islands/portal/PortalPage'));
const CafeIslandPage = lazy(() => import('@/features/islands/CafeIslandPage'));
const NightlifeIslandPage = lazy(() => import('@/features/islands/NightlifeIslandPage'));
const DateIslandPage = lazy(() => import('@/features/islands/DateIslandPage'));
const CityWalkIslandPage = lazy(() => import('@/features/islands/CityWalkIslandPage'));

const RecommendPage = lazy(() => import('@/features/recommend/RecommendPage'));
const FootprintPage = lazy(() => import('@/features/footprint/FootprintPage'));
const ManagePage = lazy(() => import('@/features/manage/ManagePage'));
const WheelPage = lazy(() => import('@/features/wheel/WheelPage'));
const BattlePage = lazy(() => import('@/features/battle/BattlePage'));
const CrawlPage = lazy(() => import('@/features/crawl/CrawlPage'));

const PageFallback: React.FC = () => (
  <div className="space-y-3 p-4">
    <SkeletonCard />
    <SkeletonCard />
  </div>
);

const withSuspense = (node: React.ReactNode) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

export const router = createHashRouter([
  { path: '/', element: withSuspense(<PortalPage />) },
  { path: '/islands/cafe', element: withSuspense(<CafeIslandPage />) },
  { path: '/islands/nightlife', element: withSuspense(<NightlifeIslandPage />) },
  { path: '/islands/date', element: withSuspense(<DateIslandPage />) },
  { path: '/islands/citywalk', element: withSuspense(<CityWalkIslandPage />) },
  {
    element: <EatWhatLayout />,
    children: [
      { path: '/eat', element: withSuspense(<RecommendPage />) },
      { path: '/footprint', element: withSuspense(<FootprintPage />) },
      { path: '/manage', element: withSuspense(<ManagePage />) },
      { path: '/play/wheel', element: withSuspense(<WheelPage />) },
      { path: '/play/battle', element: withSuspense(<BattlePage />) },
      { path: '/play/crawl', element: withSuspense(<CrawlPage />) },
    ],
  },
  { path: '*', element: <Navigate to="/eat" replace /> },
]);
