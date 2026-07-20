import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16 space-y-6">
      <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center shadow-lg animate-bounce">
        <Cpu className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-600">
          Error 404 • Address Fault
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Dirección de Memoria No Encontrada
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          La página o recurso al que intentas acceder no existe o ha sido movido a otro bloque de memoria.
        </p>
      </div>

      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Volver a la Página de Inicio
      </Link>
    </div>
  );
};
