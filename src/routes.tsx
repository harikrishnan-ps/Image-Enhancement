import EnhancementPage from './pages/EnhancementPage';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Low-Light Image Enhancer',
    path: '/',
    element: <EnhancementPage />
  }
];

export default routes;
