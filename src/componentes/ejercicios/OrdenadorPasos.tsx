import React, { useState, useEffect } from 'react';
import { StepItem, ProblemDataField } from '../../tipos';
import { Lightbulb, CheckCircle, ArrowUp, ArrowDown, Play, Award } from 'lucide-react';
import { InlineMath, BlockMath } from 'react-katex';
import { motion, AnimatePresence } from 'framer-motion';

interface StepSorterProps {
  steps: StepItem[];
  problemData: ProblemDataField[];
  formulaPanel?: {
    title: string;
    latex: string;
    variables: { symbol: string; meaning: string }[];
  };
  prompt: string;
  correctFeedback: string;
  incorrectFeedback: string;
  hints: string[];
  onSubmit: (score: number, attempts: number, hintsUsed: number) => void;
}

export const StepSorter: React.FC<StepSorterProps> = ({
  steps,
  problemData,
  formulaPanel,
  prompt,
  hints,
  onSubmit,
}) => {
  // Estados del juego
  const [items, setItems] = useState<StepItem[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(100);
  const [hintsUsed, setHintsUsed] = useState<number[]>([]);
  const [showHintIndex, setShowHintIndex] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [errorDetails, setErrorDetails] = useState<string>('');
  
  // Estados de reproducción automática de la solución
  const [showSolutionFlow, setShowSolutionFlow] = useState(false);
  const [flowStepIdx, setFlowStepIdx] = useState(0);

  // Inicializar
  useEffect(() => {
    // Desordenar los pasos al iniciar (asegurarse de que no estén ya ordenados)
    let scrambled = [...steps];
    do {
      scrambled = [...steps].sort(() => Math.random() - 0.5);
    } while (isAlreadyCorrect(scrambled, steps));

    setItems(scrambled);
    setAttempts(0);
    setScore(100);
    setHintsUsed([]);
    setShowHintIndex(null);
    setIsCorrect(null);
    setErrorDetails('');
    setShowSolutionFlow(false);
    setFlowStepIdx(0);
  }, [steps]);

  // Asistente para verificar si el arreglo está ordenado
  const isAlreadyCorrect = (arr: StepItem[], _original: StepItem[]) => {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].logicalOrder !== i + 1) return false;
    }
    return true;
  };

  // Reordenar elementos: Mover hacia arriba
  const handleMoveUp = (idx: number) => {
    if (idx === 0) return;
    const newItems = [...items];
    const temp = newItems[idx];
    newItems[idx] = newItems[idx - 1];
    newItems[idx - 1] = temp;
    setItems(newItems);
    setIsCorrect(null);
    setErrorDetails('');
  };

  // Reordenar elementos: Mover hacia abajo
  const handleMoveDown = (idx: number) => {
    if (idx === items.length - 1) return;
    const newItems = [...items];
    const temp = newItems[idx];
    newItems[idx] = newItems[idx + 1];
    newItems[idx + 1] = temp;
    setItems(newItems);
    setIsCorrect(null);
    setErrorDetails('');
  };

  // Ordenamiento por arrastrar y soltar
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const handleDragStart = (idx: number) => {
    setDraggedIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === idx) return;

    const newItems = [...items];
    const draggedItem = newItems[draggedIdx];
    newItems.splice(draggedIdx, 1);
    newItems.splice(idx, 0, draggedItem);
    setDraggedIdx(idx);
    setItems(newItems);
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    setIsCorrect(null);
    setErrorDetails('');
  };

  // Comprobar respuestas paso a paso buscando errores de dependencia
  const handleCheck = () => {
    setAttempts(prev => prev + 1);

    // Identificar dependencias lógicas
    let firstErrorIndex = -1;
    let dependencyMessage = '';

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      
      // La comprobación directa es si el paso actual está colocado en la posición correcta (orden indexado en 1)
      // Dado que es un flujo directo, cualquier paso i colocado en la posición 'i' debe tener todos sus pasos predecesores lógicos apareciendo antes que él.
      if (item.dependencyIds && item.dependencyIds.length > 0) {
        const missingDeps = item.dependencyIds.filter(depId => {
          // Verificar si esta dependencia está ubicada DESPUÉS del paso actual en la lista
          const depIndex = items.findIndex(x => x.id === depId);
          return depIndex > i; // verdadero si el paso dependiente está colocado después de este paso
        });

        if (missingDeps.length > 0) {
          firstErrorIndex = i;
          const depStep = steps.find(x => x.id === missingDeps[0]);
          dependencyMessage = `Fallo de dependencia lógica: Colocaste el paso "${item.text.slice(0, 40)}..." antes del paso requerido "${depStep?.text.slice(0, 40)}...". ¡No puedes usar una variable en una operación antes de haberla calculado!`;
          break;
        }
      }

      // También comprobar el orden absoluto por sentido matemático
      if (item.logicalOrder !== i + 1) {
        firstErrorIndex = i;
        dependencyMessage = `El paso "${item.text.slice(0, 40)}..." está en una posición incorrecta de la secuencia lógica de resolución.`;
        break;
      }
    }

    if (firstErrorIndex === -1) {
      setIsCorrect(true);
      setErrorDetails('');
      setShowSolutionFlow(true);
      setFlowStepIdx(0);
      onSubmit(score, attempts + 1, hintsUsed.length);
    } else {
      setIsCorrect(false);
      setErrorDetails(dependencyMessage);
      setScore(prev => Math.max(10, prev - 15));
    }
  };

  // Pasos del diagrama de flujo de la solución de reproducción automática
  useEffect(() => {
    if (showSolutionFlow && flowStepIdx < steps.length) {
      const timer = setTimeout(() => {
        setFlowStepIdx(prev => prev + 1);
      }, 2500); // Progresar cada 2.5s
      return () => clearTimeout(timer);
    }
  }, [showSolutionFlow, flowStepIdx, steps.length]);

  // Pistas
  const handleUseHint = (hintIdx: number) => {
    if (hintsUsed.includes(hintIdx)) {
      setShowHintIndex(hintIdx);
      return;
    }

    setHintsUsed(prev => [...prev, hintIdx]);
    setShowHintIndex(hintIdx);
    setScore(prev => Math.max(10, prev - (hintIdx === 0 ? 5 : hintIdx === 1 ? 15 : 30)));

    if (hintIdx === 1) {
      // Encontrar el primer paso mal colocado e intercambiarlo a su índice correcto
      // (Esto sirve como una pista visual en el ordenamiento)
      const newItems = [...items];
      const misplacedIdx = newItems.findIndex((item, idx) => item.logicalOrder !== idx + 1);
      if (misplacedIdx !== -1) {
        const correctOrder = misplacedIdx + 1;
        const targetIdx = newItems.findIndex(item => item.logicalOrder === correctOrder);
        // Swap
        const temp = newItems[misplacedIdx];
        newItems[misplacedIdx] = newItems[targetIdx];
        newItems[targetIdx] = temp;
        setItems(newItems);
      }
    } else if (hintIdx === 2) {
      // Auto-colocar: Ordenar todo el arreglo correctamente
      const sorted = [...items].sort((a, b) => a.logicalOrder - b.logicalOrder);
      setItems(sorted);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Área izquierda: Enunciado del problema y Lista del clasificador */}
      <div className="lg:col-span-8 space-y-6">
        {/* Puntaje y Cabecera */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Nivel Intermedio: Resuelve el Proceso
            </span>
            <p className="text-xs text-slate-300 font-medium leading-relaxed font-sans">
              Reorganiza secuencialmente las tarjetas de resolución matemática del problema.
            </p>
          </div>

          <div className="flex gap-4 shrink-0 font-mono text-center">
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Puntaje</span>
              <span className="text-base font-extrabold text-blue-300">{score} pts</span>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Intentos</span>
              <span className="text-base font-extrabold text-slate-300">{attempts}</span>
            </div>
          </div>
        </div>

        {/* Tarjeta de enunciado del problema */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-2">
            Enunciado del Problema
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed font-sans">
            {prompt}
          </p>

          {/* Extractor de variables coloreado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {problemData.map((data, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs flex justify-between items-center font-semibold font-sans ${data.color}`}
              >
                <span>{data.label}:</span>
                <span className="font-extrabold font-mono text-slate-900">{data.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lista del clasificador */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wide px-1">
            Pasos de Resolución Desordenados
          </div>

          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-3xs hover:border-blue-400 transition-all flex items-center justify-between gap-4 select-none cursor-grab active:cursor-grabbing hover:bg-slate-50/50"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Indicador visual de numeración */}
                  <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 font-sans leading-relaxed">
                      {item.text}
                    </p>
                    {item.math && (
                      <div className="bg-slate-950 text-white py-1 px-2.5 rounded-lg text-center shadow-inner overflow-x-auto text-[11px] font-mono w-fit max-w-full">
                        <InlineMath math={item.math} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Acciones de ordenamiento para accesibilidad de teclado */}
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveUp(idx)}
                    disabled={idx === 0}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:hover:bg-slate-100 transition-colors"
                    title="Subir paso"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDown(idx)}
                    disabled={idx === items.length - 1}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:hover:bg-slate-100 transition-colors"
                    title="Bajar paso"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cajón de pistas */}
        <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Lightbulb className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
              Pistas de Resolución
            </span>
            <span className="text-[10px] text-slate-500 font-bold">Pistas: {hintsUsed.length} / 3</span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleUseHint(0)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                hintsUsed.includes(0) ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-white border-slate-200'
              }`}
            >
              Pista 1: Conceptual (-5 pts)
            </button>
            <button
              type="button"
              onClick={() => handleUseHint(1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                hintsUsed.includes(1) ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-white border-slate-200'
              }`}
            >
              Pista 2: Corregir 1 pieza (-15 pts)
            </button>
            <button
              type="button"
              onClick={() => handleUseHint(2)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                hintsUsed.includes(2) ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-white border-slate-200'
              }`}
            >
              Pista 3: Ordenar todo (-30 pts)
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
                {hints[showHintIndex]}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Botón de acción */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleCheck}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <CheckCircle className="w-4 h-4" /> Verificar Orden de Pasos
          </button>
        </div>

        {/* Comentarios de detalles del error de validación */}
        {isCorrect === false && errorDetails && (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-xs text-rose-950 space-y-1">
            <div className="font-extrabold flex items-center gap-1">
              <span>⚠️ Error lógico detectado:</span>
            </div>
            <p className="font-medium leading-relaxed text-slate-800">{errorDetails}</p>
          </div>
        )}
      </div>

      {/* Área derecha: Panel de referencia de fórmulas y Animación de flujo de éxito */}
      <div className="lg:col-span-4 space-y-4">
        {/* Panel de referencia de fórmulas */}
        {formulaPanel && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1.5">
              {formulaPanel.title}
            </h4>
            <div className="bg-slate-950 text-white p-3 rounded-lg text-center overflow-x-auto text-xs font-mono">
              <BlockMath math={formulaPanel.latex} />
            </div>
            <div className="space-y-2">
              {formulaPanel.variables.map((v, i) => (
                <div key={i} className="text-[11px] font-sans text-slate-600 leading-relaxed">
                  <strong className="font-mono text-blue-600"><InlineMath math={v.symbol} /></strong>: {v.meaning}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Animación del flujo cuando está resuelto */}
        {showSolutionFlow && (
          <div className="bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 text-white rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
            <div className="flex items-center gap-1 text-xs font-bold text-blue-200 uppercase tracking-widest">
              <Play className="w-4 h-4 animate-spin-slow" /> Reproducción de Solución
            </div>

            <h4 className="text-sm font-extrabold text-white">Flujo de Dependencias Lógicas:</h4>

            {/* los pasos del diagrama de flujo aparecen secuencialmente */}
            <div className="space-y-2.5 relative">
              {steps.map((st, idx) => {
                const isStepVisible = flowStepIdx >= idx;
                return (
                  <motion.div
                    key={st.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={isStepVisible ? { opacity: 1, x: 0 } : { opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className={`p-3 rounded-xl border text-[11px] font-sans transition-all ${
                      flowStepIdx === idx
                        ? 'bg-white text-slate-900 border-white font-extrabold scale-102 shadow-md'
                        : 'bg-blue-800/60 border-blue-700/60 text-blue-100'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>Paso {idx + 1}</span>
                      {st.math && (
                        <span className="font-mono font-semibold px-1 rounded bg-black/10">
                          <InlineMath math={st.math.split('=')[0]} />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 leading-snug font-medium text-slate-200">{st.text}</p>
                    {st.math && (
                      <div className="mt-1.5 bg-black/25 py-1 px-2 rounded font-mono text-center text-[10px]">
                        <InlineMath math={st.math} />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {flowStepIdx >= steps.length && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white/20 border border-white/20 p-3 rounded-xl text-center text-xs space-y-1"
              >
                <div className="font-extrabold text-white flex items-center justify-center gap-1">
                  <Award className="w-4 h-4 text-amber-300" /> ¡Completado!
                </div>
                <p className="text-[10px] text-blue-100 font-medium">
                  Has dominado la secuencia del pipeline con stalls.
                </p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
