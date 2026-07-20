import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, RotateCcw, Activity } from 'lucide-react';
import { useProgressStore } from '../../store/almacenProgreso';

export const Navbar: React.FC = () => {
  const { resetProgress } = useProgressStore();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Hardware Lab Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">
              Arqui<span className="text-blue-600">Lab</span>
            </span>
          </div>
        </Link>

        {/* Technical Status Pill */}
        <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono font-semibold">
          <Activity className="w-3.5 h-3.5 text-blue-600" />
          <span>CPU LAB :: SIMULADOR DE ARQUITECTURA</span>
        </div>

        {/* Minimalist Action */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetProgress();
              window.location.reload();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors border border-slate-200"
            title="Reiniciar Estado de la Demo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
