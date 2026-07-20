import React, { useState, useEffect } from 'react';
import { DragItem, FormulaSlot } from '../../tipos';
import { Lightbulb, RotateCcw, CheckCircle, Keyboard, Brain } from 'lucide-react';
import { InlineMath } from 'react-katex';
import { motion, AnimatePresence } from 'framer-motion';

interface DragDropFormulaProps {
  dragItems: DragItem[];
  slots: FormulaSlot[];
  prompt: string;
  correctFeedback: string;
  incorrectFeedback: string;
  hints: string[];
  targetFormula?: string;
  onSubmit: (score: number, attempts: number, hintsUsed: number) => void;
}

export const DragDropFormula: React.FC<DragDropFormulaProps> = ({
  dragItems,
  slots,
  prompt,
  correctFeedback,
  incorrectFeedback,
  hints,
  onSubmit,
}) => {
  // Estado del juego
  const [placedItems, setPlacedItems] = useState<Record<string, DragItem | null>>({});
  const [selectedBankItem, setSelectedBankItem] = useState<DragItem | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(100);
  const [hintsUsed, setHintsUsed] = useState<number[]>([]);
  const [showHintIndex, setShowHintIndex] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  
  // Asistente de ranura resaltada para la pista 2
  const [highlightedSlotId, setHighlightedSlotId] = useState<string | null>(null);

  // Inicializar ranuras
  useEffect(() => {
    const initialSlots: Record<string, DragItem | null> = {};
    slots.forEach(s => {
      initialSlots[s.id] = null;
    });
    setPlacedItems(initialSlots);
    setAttempts(0);
    setScore(100);
    setHintsUsed([]);
    setShowHintIndex(null);
    setIsCorrect(null);
    setFeedbackMessage('');
    setHighlightedSlotId(null);
  }, [slots, dragItems]);

  // Accesibilidad: Manejar selección por teclado en el banco
  const handleBankItemClick = (item: DragItem) => {
    // Si el elemento ya está colocado en algún lado, no seleccionarlo
    const isAlreadyPlaced = Object.values(placedItems).some(placed => placed?.id === item.id);
    if (isAlreadyPlaced) return;

    if (selectedBankItem?.id === item.id) {
      setSelectedBankItem(null);
    } else {
      setSelectedBankItem(item);
    }
  };

  // Colocar el elemento seleccionado en la ranura
  const handleSlotClick = (slotId: string) => {
    const existingPlaced = placedItems[slotId];

    if (selectedBankItem) {
      // Verificar si este elemento ya está colocado en otra ranura, si es así limpiarlo allí
      const newPlaced = { ...placedItems };
      Object.keys(newPlaced).forEach(sId => {
        if (newPlaced[sId]?.id === selectedBankItem.id) {
          newPlaced[sId] = null;
        }
      });

      // Colocar el elemento
      newPlaced[slotId] = selectedBankItem;
      setPlacedItems(newPlaced);
      setSelectedBankItem(null);
      
      // Limpiar el estado de acierto al cambiar
      setIsCorrect(null);
      setFeedbackMessage('');
    } else if (existingPlaced) {
      // Quitar el elemento de la ranura
      setPlacedItems(prev => ({ ...prev, [slotId]: null }));
      setIsCorrect(null);
      setFeedbackMessage('');
    }
  };

  // Inicio del arrastre
  const handleDragStart = (e: React.DragEvent, item: DragItem) => {
    e.dataTransfer.setData('text/plain', item.id);
    setSelectedBankItem(item);
  };

  // Permitir soltar
  const handleDragOver = (e: React.DragEvent, _slotId: string) => {
    e.preventDefault();
    // Resaltado visual de pista o resaltado genérico de arrastre
  };

  // Soltar elemento
  const handleDrop = (e: React.DragEvent, slotId: string) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain');
    const item = dragItems.find(i => i.id === itemId);
    if (item) {
      const newPlaced = { ...placedItems };
      // Quitar de cualquier otra ranura
      Object.keys(newPlaced).forEach(sId => {
        if (newPlaced[sId]?.id === item.id) {
          newPlaced[sId] = null;
        }
      });
      newPlaced[slotId] = item;
      setPlacedItems(newPlaced);
      setSelectedBankItem(null);
      setIsCorrect(null);
      setFeedbackMessage('');
    }
  };

  // Comprobar respuestas
  const handleCheck = () => {
    setAttempts(prev => prev + 1);
    
    let allCorrect = true;

    slots.forEach(s => {
      const placed = placedItems[s.id];
      if (!placed || placed.symbol !== s.expectedSymbol) {
        allCorrect = false;
      }
    });

    if (allCorrect) {
      setIsCorrect(true);
      setFeedbackMessage(correctFeedback);
      onSubmit(score, attempts + 1, hintsUsed.length);
    } else {
      setIsCorrect(false);
      setFeedbackMessage(incorrectFeedback);
      // Deducir puntos por comprobación incorrecta
      setScore(prev => Math.max(10, prev - 15));
    }
  };

  // Reiniciar ejercicio
  const handleReset = () => {
    const initialSlots: Record<string, DragItem | null> = {};
    slots.forEach(s => {
      initialSlots[s.id] = null;
    });
    setPlacedItems(initialSlots);
    setIsCorrect(null);
    setFeedbackMessage('');
    setSelectedBankItem(null);
    setHighlightedSlotId(null);
  };

  // Disparadores de pistas
  const handleUseHint = (hintIdx: number) => {
    if (hintsUsed.includes(hintIdx)) {
      setShowHintIndex(hintIdx);
      return;
    }

    const updatedHints = [...hintsUsed, hintIdx];
    setHintsUsed(updatedHints);
    setShowHintIndex(hintIdx);

    // Deducir puntos según el nivel de la pista
    if (hintIdx === 0) {
      setScore(prev => Math.max(10, prev - 5)); // Concepto
    } else if (hintIdx === 1) {
      setScore(prev => Math.max(10, prev - 15)); // Resaltado parcial
      // Encontrar la primera ranura vacía o incorrecta y resaltarla
      const mismatchSlot = slots.find(s => placedItems[s.id]?.symbol !== s.expectedSymbol);
      if (mismatchSlot) {
        setHighlightedSlotId(mismatchSlot.id);
        setTimeout(() => setHighlightedSlotId(null), 5000); // Resaltar por 5s
      }
    } else if (hintIdx === 2) {
      setScore(prev => Math.max(10, prev - 30)); // Auto-colocar
      // Encontrar la primera ranura incorrecta/vacía y auto-llenarla
      const incorrectSlot = slots.find(s => placedItems[s.id]?.symbol !== s.expectedSymbol);
      if (incorrectSlot) {
        const correctItem = dragItems.find(item => item.symbol === incorrectSlot.expectedSymbol);
        if (correctItem) {
          // Quitar de otras ranuras si ya está colocado
          const newPlaced = { ...placedItems };
          Object.keys(newPlaced).forEach(sId => {
            if (newPlaced[sId]?.id === correctItem.id) {
              newPlaced[sId] = null;
            }
          });
          newPlaced[incorrectSlot.id] = correctItem;
          setPlacedItems(newPlaced);
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Instrucciones y Cabecera de Puntuación */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
            <Brain className="w-4 h-4" /> Ejercicio de Fundamentos
          </h3>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            {prompt}
          </p>
        </div>

        <div className="flex gap-4 shrink-0 font-mono">
          <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Puntaje</span>
            <span className="text-base font-extrabold text-blue-300">{score} pts</span>
          </div>
          <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Intentos</span>
            <span className="text-base font-extrabold text-slate-300">{attempts}</span>
          </div>
        </div>
      </div>

      {/* Área de colocación de la fórmula del espacio de trabajo */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6 relative overflow-hidden">
        <div className="text-center font-mono text-xs font-semibold text-slate-500 flex items-center justify-center gap-1">
          <Keyboard className="w-3.5 h-3.5 text-blue-600" />
          <span>Fórmula en Construcción</span>
        </div>

        {/* Contenedor de ranuras de soltar */}
        <div className="flex flex-wrap items-center justify-center gap-3 py-8 px-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[140px]">
          {slots.map((slot) => {
            const placed = placedItems[slot.id];
            const isHighlighted = highlightedSlotId === slot.id;
            
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => handleSlotClick(slot.id)}
                onDragOver={(e) => handleDragOver(e, slot.id)}
                onDrop={(e) => handleDrop(e, slot.id)}
                className={`min-w-[64px] sm:min-w-[80px] h-12 rounded-xl border-2 transition-all flex flex-col items-center justify-center text-center p-1 relative font-mono select-none ${
                  placed
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : isHighlighted
                    ? 'bg-amber-50 border-amber-500 border-dashed animate-pulse ring-2 ring-amber-400'
                    : 'bg-white border-slate-300 border-dashed text-slate-400 hover:border-blue-500 hover:bg-blue-50/50'
                }`}
                title={placed ? `${placed.label}: ${placed.description}` : `Espacio para: ${slot.description}`}
              >
                {placed ? (
                  <div className="flex flex-col items-center">
                    <span className="font-extrabold text-sm sm:text-base leading-none">
                      <InlineMath math={placed.symbol} />
                    </span>
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-wider block font-semibold opacity-75 mt-1 font-sans">
                      {placed.label}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-sans tracking-wide">
                    {slot.id.replace('slot-', '')}
                  </span>
                )}

                {/* Asistente de subtítulo que muestra lo esperado para depuración o lector de pantalla accesible */}
                <span className="sr-only">Espacio {slot.id.replace('slot-', '')}</span>
              </button>
            );
          })}
        </div>

        {/* Banco de selección de variables */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-1">
            Banco de Elementos Arrastrables
          </div>
          <div className="flex flex-wrap gap-2.5">
            {dragItems.map((item) => {
              const isPlaced = Object.values(placedItems).some(p => p?.id === item.id);
              const isSelected = selectedBankItem?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  draggable={!isPlaced}
                  onDragStart={(e) => handleDragStart(e, item)}
                  onClick={() => handleBankItemClick(item)}
                  disabled={isPlaced}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold font-mono flex items-center gap-2 select-none transition-all ${
                    isPlaced
                      ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed opacity-50'
                      : isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-500 shadow-sm scale-102 font-extrabold'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-3xs cursor-grab active:cursor-grabbing hover:border-slate-300'
                  }`}
                  title={`${item.label}: ${item.description}`}
                >
                  <span className="font-extrabold text-sm text-slate-900 leading-none">
                    <InlineMath math={item.symbol} />
                  </span>
                  <span className="text-[9px] uppercase tracking-wide font-sans bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cajón de pistas progresivo interactivo */}
      <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
            <Lightbulb className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
            Sistema de Ayuda Pedagógica
          </span>
          <div className="text-[10px] text-slate-500 font-bold">
            Pistas usadas: {hintsUsed.length} / 3
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleUseHint(0)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              hintsUsed.includes(0)
                ? 'bg-amber-100 border-amber-300 text-amber-800 font-extrabold'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Pista 1: Conceptual (-5 pts)
          </button>
          <button
            type="button"
            onClick={() => handleUseHint(1)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              hintsUsed.includes(1)
                ? 'bg-amber-100 border-amber-300 text-amber-800 font-extrabold'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Pista 2: Ubicación (-15 pts)
          </button>
          <button
            type="button"
            onClick={() => handleUseHint(2)}
            disabled={hintsUsed.includes(2) && isCorrect !== null}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              hintsUsed.includes(2)
                ? 'bg-amber-100 border-amber-300 text-amber-800 font-extrabold'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            Pista 3: Auto-Colocar (-30 pts)
          </button>
        </div>

        <AnimatePresence mode="wait">
          {showHintIndex !== null && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-xl p-3 border border-amber-200 text-xs text-slate-800 leading-relaxed font-sans font-medium"
            >
              <strong>Detalle de Pista {showHintIndex + 1}:</strong> {hints[showHintIndex]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panel de retroalimentación y botones de verificación */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
        </button>

        <button
          type="button"
          onClick={handleCheck}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
        >
          <CheckCircle className="w-4 h-4" /> Comprobar Fórmula
        </button>
      </div>

      {/* Tarjeta de retroalimentación de validación */}
      {isCorrect !== null && (
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all duration-300 flex items-start gap-4 ${
            isCorrect
              ? 'bg-cyan-50 border-cyan-200 text-cyan-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {isCorrect ? (
              <span className="w-7 h-7 bg-cyan-500 text-white border border-cyan-400 rounded-full flex items-center justify-center font-extrabold text-sm">
                ✓
              </span>
            ) : (
              <span className="w-7 h-7 bg-rose-500 text-white border border-rose-400 rounded-full flex items-center justify-center font-extrabold text-sm">
                ✗
              </span>
            )}
          </div>
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm">
              {isCorrect ? '¡Comprobación Correcta!' : 'Comprobación Incorrecta'}
            </h4>
            <p className="text-xs text-slate-800 font-medium leading-relaxed">
              {feedbackMessage}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
