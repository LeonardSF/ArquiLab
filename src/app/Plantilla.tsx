import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../componentes/diseno/BarraNavegacion';
import { Footer } from '../componentes/diseno/PiePagina';
import { useProgressStore } from '../store/almacenProgreso';

export const Layout: React.FC = () => {
  const { pathname } = useLocation();
  const { updateStreak } = useProgressStore();

  // Scroll to top on route change & update study streak
  useEffect(() => {
    window.scrollTo(0, 0);
    updateStreak();
  }, [pathname, updateStreak]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
