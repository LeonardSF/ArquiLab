import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './Plantilla';

// Carga diferida de las páginas activas
const HomePage = lazy(() => import('../paginas/PaginaInicio').then((m) => ({ default: m.HomePage })));
const NotFoundPage = lazy(() => import('../paginas/PaginaNoEncontrada').then((m) => ({ default: m.NotFoundPage })));

const LoadingFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-xs font-mono text-slate-500 font-bold">Cargando ArquiLab...</span>
    </div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <NotFoundPage />
          </Suspense>
        ),
      },
    ],
  },
]);
