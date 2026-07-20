import React from 'react';
import { Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-white text-sm">
            Arqui<span className="text-blue-500">Lab</span>
          </span>
          <span className="text-slate-500 font-medium ml-2">
            — Prototipo Interactivo de Demostración
          </span>
        </div>

        <div className="text-slate-400 font-medium flex items-center gap-1">
          <span>Diseñado y creado por</span>
          <span className="font-extrabold text-white underline decoration-blue-500 underline-offset-4">
            Leonardo Sánchez
          </span>
        </div>
      </div>
    </footer>
  );
};
