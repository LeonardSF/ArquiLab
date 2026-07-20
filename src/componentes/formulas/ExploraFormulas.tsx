import React, { useState } from 'react';
import { InlineMath } from 'react-katex';
import { Info, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface FormulaVariable {
  symbol: string;
  name: string;
  meaning: string;
  unit?: string;
  color: string; // Nombre de la clase de Tailwind para fondos/texto
  borderColor: string;
}

interface FormulaExplorerProps {
  latex: string;
  variables: FormulaVariable[];
  title?: string;
}

export const FormulaExplorer: React.FC<FormulaExplorerProps> = ({
  latex,
  variables,
  title = "Explorador de Fórmulas Interactivo"
}) => {
  const [activeVarSymbol, setActiveVarSymbol] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-blue-600" />
          {title}
        </h4>
        <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Pasa el cursor o selecciona para ver detalles</span>
        </div>
      </div>

      {/* Visualización principal de la ecuación en LaTeX */}
      <div className="bg-slate-950 text-white py-6 px-4 rounded-xl text-center shadow-inner relative overflow-x-auto">
        <div className="inline-block min-w-full text-base sm:text-xl font-mono py-1">
          <InlineMath math={latex} />
        </div>

        {/* Pequeñas etiquetas sutiles en el área de la fórmula */}
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-white/10 text-[9px] text-slate-400 font-mono">
          KaTeX
        </div>
      </div>

      {/* Cuadrícula interactiva de variables */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {variables.map((v) => {
          const isActive = activeVarSymbol === v.symbol;
          return (
            <button
              key={v.symbol}
              type="button"
              onMouseEnter={() => setActiveVarSymbol(v.symbol)}
              onMouseLeave={() => setActiveVarSymbol(null)}
              onFocus={() => setActiveVarSymbol(v.symbol)}
              onBlur={() => setActiveVarSymbol(null)}
              className={`p-3 rounded-xl border text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 flex flex-col justify-between ${
                isActive
                  ? `${v.color} ${v.borderColor} shadow-xs scale-102`
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-mono font-extrabold text-sm px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-900 shadow-3xs">
                  <InlineMath math={v.symbol} />
                </span>
                {v.unit && (
                  <span className="text-[10px] font-bold text-slate-500 font-mono uppercase bg-slate-200/50 px-1.5 py-0.5 rounded">
                    {v.unit}
                  </span>
                )}
              </div>
              <div className="mt-2 text-xs font-extrabold text-slate-900">
                {v.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Descripción detallada de la variable activa */}
      <div className="min-h-[70px] relative border border-dashed border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {activeVarSymbol ? (
            (() => {
              const v = variables.find((x) => x.symbol === activeVarSymbol);
              if (!v) return null;
              return (
                <motion.div
                  key={v.symbol}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="w-full text-xs text-slate-800 space-y-1"
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${v.color.replace('bg-', 'bg-').split(' ')[0]}`} />
                    <span>Definición de <span className="font-mono font-extrabold text-blue-700"><InlineMath math={v.symbol} /></span> ({v.name}):</span>
                  </div>
                  <p className="leading-relaxed text-slate-600 pl-4 font-medium">
                    {v.meaning}
                  </p>
                </motion.div>
              );
            })()
          ) : (
            <span className="text-xs text-slate-400 italic text-center font-medium">
              Interactúa con los términos superiores para explorar sus significados matemáticos y físicos.
            </span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
