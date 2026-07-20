import React, { useState, useEffect } from 'react';
import { LEVELS } from '../data/niveles';
import { LESSONS } from '../data/lecciones';
import { EXERCISES } from '../data/ejercicios';
import { useProgressStore } from '../store/almacenProgreso';
import { FormulaExplorer, FormulaVariable } from '../componentes/formulas/ExploraFormulas';
import { DragDropFormula } from '../componentes/ejercicios/ArrastrarFormula';
import { StepSorter } from '../componentes/ejercicios/OrdenadorPasos';
import { InteractiveSimulator } from '../componentes/ejercicios/SimuladorInteractivo';
import { 
  Cpu, Zap, Layers, Lock, Star, Flame, Trophy, 
  Clock, RefreshCw, RotateCcw, Edit2, CheckCircle2,
  Brain, Activity, ChevronRight
} from 'lucide-react';
import { BlockMath } from 'react-katex';
import { motion, AnimatePresence } from 'framer-motion';

export const HomePage: React.FC = () => {
  // Estado de progreso de la tienda global (Global Store)
  const {
    unlockedLevels,
    scoresByLevel,
    starsByLevel,
    completedLevels,
    streak,
    userName,
    totalStudySeconds,
    resetProgress,
    setUserName,
    completeLesson,
    submitExerciseResult,
    incrementStudyTime
  } = useProgressStore();

  // Estados del nivel y paso seleccionados
  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(1);
  const [levelStep, setLevelStep] = useState<'learn' | 'practice'>('learn');
  const [learnSubStep, setLearnSubStep] = useState<'theory' | 'formula' | 'example'>('theory');

  // Estados del perfil interactivo
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  // Estado del ejemplo resuelto paso a paso
  const [exampleStepIdx, setExampleStepIdx] = useState(0);

  // Estado de la celebración
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationData, setCelebrationData] = useState<{
    score: number;
    stars: number;
    attempts: number;
    hintsUsedCount: number;
  } | null>(null);

  // Simulación del temporizador para incrementar el tiempo de estudio
  useEffect(() => {
    const timer = setInterval(() => {
      incrementStudyTime(10);
    }, 10000);
    return () => clearInterval(timer);
  }, [incrementStudyTime]);

  // Sincronizar el nivel seleccionado con el desbloqueado más alto si el actual está bloqueado
  useEffect(() => {
    if (!unlockedLevels.includes(selectedLevelNum)) {
      const highestUnlocked = Math.max(...unlockedLevels, 1);
      setSelectedLevelNum(highestUnlocked);
    }
  }, [unlockedLevels, selectedLevelNum]);

  // Cargar los datos de configuración del nivel
  const level = LEVELS.find((l) => l.number === selectedLevelNum) || LEVELS[0];
  const lesson = LESSONS.find((l) => l.levelNumber === selectedLevelNum) || LESSONS[0];
  const exercise = EXERCISES.find((e) => e.levelNumber === selectedLevelNum) || EXERCISES[0];

  // Calcular estadísticas generales
  const totalLevels = LEVELS.length;
  const completedCount = completedLevels.length;
  const progressPercent = Math.round((completedCount / totalLevels) * 100);
  const totalStars = Object.values(starsByLevel).reduce((a, b) => a + b, 0);
  const maxStars = totalLevels * 3;

  const handleLevelSelect = (lvlNum: number) => {
    if (unlockedLevels.includes(lvlNum)) {
      setSelectedLevelNum(lvlNum);
      setLevelStep('learn');
      setLearnSubStep('theory');
      setExampleStepIdx(0);
      setShowCelebration(false);
    }
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
      setIsEditingName(false);
    }
  };

  const handleFinishLesson = () => {
    completeLesson(lesson.id, selectedLevelNum);
    setLevelStep('practice');
  };

  const handleExerciseComplete = (score: number, attempts: number, hintsUsedCount: number) => {
    // Guardar o actualizar los resultados del ejercicio en Zustand
    let calculatedStars = 0;
    if (score >= 70) {
      if (attempts === 1 && hintsUsedCount === 0) {
        calculatedStars = 3;
      } else if (attempts <= 2 && hintsUsedCount <= 1) {
        calculatedStars = 2;
      } else {
        calculatedStars = 1;
      }
    }

    const result = {
      exerciseId: exercise.id,
      levelNumber: selectedLevelNum,
      correct: true,
      score,
      attempts,
      hintsUsed: hintsUsedCount,
      completedAt: new Date().toISOString()
    };

    submitExerciseResult(result);

    // Mostrar el modal de celebración
    setCelebrationData({
      score,
      stars: calculatedStars,
      attempts,
      hintsUsedCount
    });
    setShowCelebration(true);
  };

  const handleAdvanceLevel = () => {
    setShowCelebration(false);
    if (selectedLevelNum < 3) {
      setSelectedLevelNum(selectedLevelNum + 1);
      setLevelStep('learn');
      setLearnSubStep('theory');
      setExampleStepIdx(0);
    }
  };

  const getLevelIcon = (num: number, sizeClass = "w-5 h-5") => {
    switch (num) {
      case 1:
        return <Cpu className={`${sizeClass}`} />;
      case 2:
        return <Layers className={`${sizeClass}`} />;
      case 3:
        return <Zap className={`${sizeClass}`} />;
      default:
        return <Cpu className={`${sizeClass}`} />;
    }
  };

  // Mapeos de variables para FormulaExplorer
  const getFormulaVariables = (): FormulaVariable[] => {
    if (selectedLevelNum === 1) {
      return [
        { symbol: 'T_CPU', name: 'Tiempo de CPU', meaning: 'Es el tiempo total en segundos que tarda la CPU en ejecutar el programa completo.', unit: 's', color: 'bg-blue-50 text-blue-900', borderColor: 'border-blue-200' },
        { symbol: 'NI', name: 'Número de Instrucciones', meaning: 'Es la cantidad total de instrucciones ejecutadas por el programa. Está determinado por el compilador.', unit: 'inst', color: 'bg-cyan-50 text-cyan-900', borderColor: 'border-cyan-200' },
        { symbol: 'CPI', name: 'Ciclos por Instrucción', meaning: 'Es el promedio de ciclos de reloj necesarios para ejecutar una sola instrucción en esta microarquitectura.', unit: 'ciclos', color: 'bg-indigo-50 text-indigo-900', borderColor: 'border-indigo-200' },
        { symbol: 'τ', name: 'Período del Ciclo de Reloj', meaning: 'Es la duración de un único pulso de reloj del procesador. Es el valor inverso a la frecuencia (τ = 1 / Freq).', unit: 'ns', color: 'bg-sky-50 text-sky-900', borderColor: 'border-sky-200' },
        { symbol: '=', name: 'Igualdad', meaning: 'Operador de asignación o igualdad matemática.', color: 'bg-slate-50 text-slate-900', borderColor: 'border-slate-200' },
        { symbol: '×', name: 'Operador Multiplicación', meaning: 'Operador de multiplicación aritmética.', color: 'bg-slate-50 text-slate-900', borderColor: 'border-slate-200' }
      ];
    } else if (selectedLevelNum === 2) {
      return [
        { symbol: 'Tiempo_{total}', name: 'Tiempo de Ejecución Total', meaning: 'Es el tiempo final en nanosegundos que tarda el pipeline segmentado en procesar el programa de instrucciones.', unit: 'ns', color: 'bg-blue-50 text-blue-900', borderColor: 'border-blue-200' },
        { symbol: 'N', name: 'Número de Instrucciones', meaning: 'La cantidad total de instrucciones de código máquina que entran en la segmentación.', unit: 'inst', color: 'bg-cyan-50 text-cyan-900', borderColor: 'border-cyan-200' },
        { symbol: 'k', name: 'Etapas de Segmentación', meaning: 'La profundidad del pipeline (número de subetapas del procesador, ej. 5 etapas).', unit: 'etapas', color: 'bg-indigo-50 text-indigo-900', borderColor: 'border-indigo-200' },
        { symbol: 'Stalls', name: 'Ciclos de Burbuja/Stall', meaning: 'Ciclos acumulados de espera introducidos debido a riesgos lógicos (RAW, colisiones estructurales).', unit: 'ciclos', color: 'bg-sky-50 text-sky-900', borderColor: 'border-sky-200' },
        { symbol: 'τ', name: 'Duración del Ciclo de Reloj', meaning: 'El período físico del reloj del procesador segmentado.', unit: 'ns', color: 'bg-violet-50 text-violet-900', borderColor: 'border-violet-200' }
      ];
    } else {
      return [
        { symbol: 'CPI_{total}', name: 'CPI Promedio Total', meaning: 'Suma ponderada de los CPI individuales multiplicados por el porcentaje de aparición de cada tipo de instrucción.', unit: 'ciclos', color: 'bg-blue-50 text-blue-900', borderColor: 'border-blue-200' },
        { symbol: 'CPI_{ALU}', name: 'CPI de Aritmética', meaning: 'Ciclos promedio para instrucciones ALU. Equivale a 1 / (Número de ALUs en paralelo).', unit: 'ciclos', color: 'bg-cyan-50 text-cyan-900', borderColor: 'border-cyan-200' },
        { symbol: 'CPI_{Mem}', name: 'CPI de Memoria', meaning: 'Ciclos promedio para carga y almacenamiento. Incluye latencia base y penalizaciones por fallos de caché RAM.', unit: 'ciclos', color: 'bg-indigo-50 text-indigo-900', borderColor: 'border-indigo-200' },
        { symbol: 'CPI_{FPU}', name: 'CPI de Coma Flotante', meaning: 'Ciclos promedio para instrucciones FPU complejas. Dividido entre el número de FPUs concurrentes.', unit: 'ciclos', color: 'bg-sky-50 text-sky-900', borderColor: 'border-sky-200' }
      ];
    }
  };

  // Definición de pasos resueltos
  const getGuidedExampleSteps = () => {
    if (selectedLevelNum === 1) {
      return [
        {
          what: 'Identificar los Datos Provistos',
          why: 'Antes de calcular, debemos saber qué variables lógicas corresponden a los datos físicos descritos en el enunciado.',
          how: 'Tenemos un procesador que corre un programa de 500,000 instrucciones (NI = 500,000). La microarquitectura promedia 1.8 ciclos por instrucción (CPI = 1.8), y el reloj oscila a una frecuencia de 2 GHz. Calculamos el período de reloj como el inverso de la frecuencia: t = 1 / (2 GHz) = 0.5 ns por ciclo.',
          katex: '\\text{NI} = 500{,}000, \\quad \\text{CPI} = 1.8, \\quad \\tau = 0.5\\text{ ns}'
        },
        {
          what: 'Calcular los Ciclos de Reloj Totales',
          why: 'Debemos acumular cuántos pasos lógicos (ciclos) requiere la CPU para completar la ejecución de todo el conjunto de instrucciones del programa.',
          how: 'Multiplicamos el número de instrucciones por la eficiencia promedio del procesador: Ciclos totales = NI * CPI = 500,000 * 1.8 = 900,000 ciclos de reloj.',
          katex: '\\text{Ciclos totales} = \\text{NI} \\times \\text{CPI} = 500{,}000 \\times 1.8 = 900{,}000\\text{ ciclos}'
        },
        {
          what: 'Calcular el Tiempo de Ejecución Físico Final',
          why: 'Buscamos convertir la cantidad abstracta de ciclos en un tiempo real en segundos utilizando la duración de cada ciclo (t).',
          how: 'Multiplicamos los ciclos totales por el período de reloj: Tiempo CPU = 900,000 ciclos * 0.5 ns/ciclo = 450,000 ns = 0.45 milisegundos. Éste es el tiempo exacto que tarda el programa en completarse.',
          katex: 'T_{\\text{CPU}} = \\text{Ciclos totales} \\times \\tau = 900{,}000 \\times 0.5\\text{ ns} = 450{,}000\\text{ ns} = 0.45\\text{ ms}'
        }
      ];
    } else if (selectedLevelNum === 2) {
      return [
        {
          what: 'Analizar las Variables de Segmentación',
          why: 'Extraemos la profundidad del cauce (k), el número de instrucciones (N), la penalización acumulada y el período para operar.',
          how: 'El enunciado nos da N = 2000 instrucciones, un pipeline de k = 5 etapas, 300 stalls lógicos y frecuencia a 1 GHz (que da un período de reloj t = 1 ns por ciclo).',
          katex: 'N = 2000, \\quad k = 5, \\quad \\text{Stalls} = 300, \\quad \\tau = 1\\text{ ns}'
        },
        {
          what: 'Calcular Ciclos de Llenado e Instrucciones Ideales',
          why: 'Un procesador segmentado requiere k ciclos para completar su primera instrucción (llenar el pipeline), y luego emite 1 instrucción por ciclo.',
          how: 'Usamos la fórmula ideal: Ciclos_ideales = N + k - 1 = 2000 + 5 - 1 = 2004 ciclos.',
          katex: '\\text{Ciclos}_{\\text{ideal}} = N + k - 1 = 2000 + 5 - 1 = 2004\\text{ ciclos}'
        },
        {
          what: 'Agregar Penalizaciones por Riesgos (Stalls)',
          why: 'Las dependencias lógicas obligan al pipeline a detener la emisión (stalls), lo cual añade ciclos adicionales al total.',
          how: 'Sumamos los stalls lógicos a la base ideal: Ciclos_reales = Ciclos_ideales + Stalls = 2004 + 300 = 2304 ciclos reales de reloj.',
          katex: '\\text{Ciclos}_{\\text{reales}} = \\text{Ciclos}_{\\text{ideal}} + \\text{Stalls} = 2004 + 300 = 2304\\text{ ciclos}'
        },
        {
          what: 'Determinar el Tiempo Total Físico y Aceleración',
          why: 'Calculamos el tiempo en nanosegundos multiplicando por t = 1 ns y determinamos el Speedup comparando con el monociclo secuencial equivalente.',
          how: 'El tiempo segmentado es 2304 * 1 ns = 2304 ns. Si un monociclo secuencial tarda 1 ciclo por instrucción a la misma frecuencia (Tiempo_mono = N * 5 etapas * 1 ns = 10,000 ns), el Speedup es 10,000 / 2304 = 4.34x de ganancia.',
          katex: 'Tiempo_{\\text{total}} = \\text{Ciclos}_{\\text{reales}} \\times \\tau = 2304 \\times 1\\text{ ns} = 2304\\text{ ns} = 2.304\\text{ }\\mu\\text{s}'
        }
      ];
    } else {
      return [
        {
          what: 'Analizar Mezcla de Instrucciones y CPI base',
          why: 'En programas reales, cada tipo de instrucción tiene una latencia diferente. Debemos calcular la contribución de cada bloque al rendimiento.',
          how: 'Tenemos un programa con 50% instrucciones de ALU (CPI = 1), 30% accesos a memoria (con 10% fallos de caché L1 y penalización de RAM de 50 ciclos) y 20% FPU (CPI = 3).',
          katex: '\\text{ALU} = 50\\%, \\quad \\text{Memoria} = 30\\%, \\quad \\text{FPU} = 20\\%'
        },
        {
          what: 'Calcular CPI Promedio de Memoria',
          why: 'El acceso a memoria es lento debido a fallos de caché. Debemos calcular su CPI promedio combinando los accesos rápidos y las penalizaciones por miss.',
          how: 'El CPI de memoria es: CPI_Mem = 1.0 + (0.10 fallos * 50 ciclos) = 1.0 + 5.0 = 6.0 ciclos por instrucción de memoria.',
          katex: 'CPI_{\\text{Mem}} = 1.0 + (1 - 0.90) \\times 50 = 1.0 + 5.0 = 6.0\\text{ ciclos}'
        },
        {
          what: 'Ponderar CPI Total y Ley de Amdahl',
          why: 'El CPI promedio final es la suma ponderada del CPI de cada tipo de instrucción. Esto demuestra qué componente es el cuello de botella.',
          how: 'CPI_total = 0.5 * 1.0 (ALU) + 0.3 * 6.0 (Mem) + 0.2 * 3.0 (FPU) = 0.5 + 1.8 + 0.6 = 2.9 ciclos/inst. Vemos que Memoria (1.8) domina el CPI promedio debido a los fallos de caché.',
          katex: 'CPI_{\\text{total}} = 0.5(1.0) + 0.3(6.0) + 0.2(3.0) = 2.9\\text{ ciclos/inst}'
        }
      ];
    }
  };

  const guidedSteps = getGuidedExampleSteps();

  // Datos de revisión pedagógica
  const getPedagogicalBreakdown = () => {
    switch (selectedLevelNum) {
      case 1:
        return {
          mastered: [
            'Ecuación general del rendimiento de CPU.',
            'Asociación de variables físicas (NI, CPI, t).',
            'Cálculo de la cantidad de ciclos por instrucción.'
          ],
          review: celebrationData && celebrationData.hintsUsedCount > 0 ? [
            'Relación de la frecuencia física del reloj con el período (t = 1/Freq).',
            'Optimización CISC vs RISC sobre NI e instrucciones complejas.'
          ] : []
        };
      case 2:
        return {
          mastered: [
            'Cálculo de ciclos de llenado del pipeline (k + N - 1).',
            'Integración de penalizaciones lógicas por stalls a ciclos reales.',
            'Cálculo de Speedup comparativo con el sistema base.'
          ],
          review: celebrationData && (celebrationData.attempts > 1 || celebrationData.hintsUsedCount > 0) ? [
            'Identificación de los riesgos (hazards) lógicos en el cauce.',
            'Diferenciación matemática entre ciclos de reloj y tiempo físico en nanosegundos.'
          ] : []
        };
      case 3:
        return {
          mastered: [
            'Efecto del paralelismo en ALUs/FPUs/Unidades de memoria.',
            'Cálculo de CPI promedio total a través de mezclas de instrucciones.',
            'Ley de Amdahl y mitigación de cuellos de botella por fallos de caché L1.'
          ],
          review: celebrationData && (celebrationData.attempts > 1 || celebrationData.hintsUsedCount > 0) ? [
            'Fórmula de penalización por fallos hacia la memoria RAM (Miss Rate * Miss Penalty).',
            'Análisis de costo-beneficio de silicio bajo restricciones físicas reales.'
          ] : []
        };
      default:
        return { mastered: [], review: [] };
    }
  };

  const { mastered, review } = getPedagogicalBreakdown();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      
      {/* Top Header Stats Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-3xl p-5 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-300 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider text-blue-200">ARQUILAB // TABLERO DE ENTRENAMIENTO</span>
          </div>

          <div className="flex items-center gap-2">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  className="bg-white/10 border border-white/20 text-white px-2.5 py-0.5 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-white max-w-[150px]"
                  autoFocus
                />
                <button type="button" onClick={handleSaveName} className="text-[10px] bg-white text-blue-800 px-2 py-0.5 rounded-md font-bold">OK</button>
              </div>
            ) : (
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-1.5">
                Estudiante: <span className="underline decoration-blue-300">{userName}</span>
                <button type="button" onClick={() => setIsEditingName(true)} className="text-blue-200 hover:text-white" title="Editar nombre">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </h2>
            )}
          </div>
        </div>

        {/* Global Stats bar items */}
        <div className="flex flex-wrap gap-4 relative z-10 font-mono">
          <div className="bg-white/10 px-3 py-1 rounded-xl border border-white/10 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
            <div>
              <span className="text-[9px] text-blue-200 block leading-none font-bold uppercase">Estrellas</span>
              <span className="text-xs font-black">{totalStars} / {maxStars}</span>
            </div>
          </div>
          <div className="bg-white/10 px-3 py-1 rounded-xl border border-white/10 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-pulse" />
            <div>
              <span className="text-[9px] text-blue-200 block leading-none font-bold uppercase">Racha</span>
              <span className="text-xs font-black">{streak} días</span>
            </div>
          </div>
          <div className="bg-white/10 px-3 py-1 rounded-xl border border-white/10 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-300" />
            <div>
              <span className="text-[9px] text-blue-200 block leading-none font-bold uppercase">Tiempo</span>
              <span className="text-xs font-black">{Math.round(totalStudySeconds / 60)} min</span>
            </div>
          </div>
          <div className="bg-white/10 px-3 py-1 rounded-xl border border-white/10 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-300" />
            <div>
              <span className="text-[9px] text-blue-200 block leading-none font-bold uppercase">Progreso</span>
              <span className="text-xs font-black">{progressPercent}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Single Page Grid: Left Level Tracker, Right workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
        
        {/* LEFT COLUMN: Map tracker panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Niveles del Desafío
            </h3>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("¿Seguro que deseas restablecer el progreso?")) {
                  resetProgress();
                  window.location.reload();
                }
              }}
              className="text-[9px] font-bold text-slate-400 hover:text-rose-600 flex items-center gap-1 border border-slate-200 hover:border-rose-100 px-2 py-1 rounded-lg transition-colors bg-slate-50"
              title="Reiniciar Progreso de la Demo"
            >
              <RefreshCw className="w-3 h-3" /> Reiniciar
            </button>
          </div>

          <div className="space-y-3 relative">
            {/* Connected route line */}
            <div className="absolute top-8 bottom-8 left-6 w-0.5 bg-slate-100 -z-10" />

            {LEVELS.map((lvl) => {
              const isUnlocked = unlockedLevels.includes(lvl.number);
              const isCompleted = completedLevels.includes(lvl.number);
              const isSelected = selectedLevelNum === lvl.number;
              const score = scoresByLevel[lvl.number] || 0;
              const stars = starsByLevel[lvl.number] || 0;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => handleLevelSelect(lvl.number)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10 scale-101'
                      : isUnlocked
                      ? 'bg-white border-slate-200 hover:border-slate-300 text-slate-800 hover:bg-slate-50/50'
                      : 'bg-slate-50/70 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Circle Node */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isSelected
                        ? 'bg-white/20 border-white/10 text-white'
                        : isCompleted
                        ? 'bg-cyan-50 border-cyan-200 text-cyan-600'
                        : isUnlocked
                        ? 'bg-blue-50 border-blue-100 text-blue-600'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}>
                      {getLevelIcon(lvl.number, "w-4.5 h-4.5")}
                    </div>
                    
                    <div className="min-w-0 text-left">
                      <span className={`text-[8px] font-mono font-bold uppercase tracking-wider block ${
                        isSelected ? 'text-blue-200' : 'text-blue-600'
                      }`}>
                        Nivel {lvl.number} • {lvl.difficulty}
                      </span>
                      <h4 className="text-xs font-black truncate">{lvl.title}</h4>
                    </div>
                  </div>

                  {/* Stars / Locks */}
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    {!isUnlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3 h-3 ${
                                i < stars 
                                  ? isSelected ? 'text-amber-300 fill-amber-300' : 'text-amber-400 fill-amber-400'
                                  : isSelected ? 'text-blue-400' : 'text-slate-200'
                              }`} 
                            />
                          ))}
                        </div>
                        {score > 0 && (
                          <span className={`text-[8px] font-mono font-bold px-1 py-0.5 rounded leading-none ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {score}%
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Badges Panel inline */}
          <div className="border-t border-slate-100 pt-4 mt-2 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Insignias Obtenidas</span>
            <div className="flex flex-wrap gap-1.5">
              {completedLevels.includes(1) && (
                <span className="px-2 py-1 rounded-lg text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-100 flex items-center gap-1">
                  <Cpu className="w-3 h-3" /> Arquitecto Novato
                </span>
              )}
              {completedLevels.includes(2) && (
                <span className="px-2 py-1 rounded-lg text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Maestro del Pipeline
                </span>
              )}
              {completedLevels.includes(3) && (
                <span className="px-2 py-1 rounded-lg text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Optimizador de Chips
                </span>
              )}
              {completedLevels.length === 0 && (
                <span className="text-[9px] text-slate-400 italic">Resuelve un nivel para ganar medallas.</span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Workspace */}
        <div className="lg:col-span-8 space-y-6 relative min-h-[500px]">
          
          {/* Stepper Steps Navigation Tabs */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex items-center justify-between text-xs font-bold text-slate-700">
            <div className="flex items-center gap-2">
              <span className="font-mono text-blue-600 uppercase">Nivel {level.number}</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-900 font-extrabold">{level.title}</span>
            </div>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLevelStep('learn')}
                className={`px-3 py-1.5 rounded-xl transition-colors font-bold text-xs ${
                  levelStep === 'learn' ? 'bg-blue-100 text-blue-800' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                1. Aprender
              </button>
              <button
                type="button"
                onClick={() => setLevelStep('practice')}
                className={`px-3 py-1.5 rounded-xl transition-colors font-bold text-xs ${
                  levelStep === 'practice' ? 'bg-blue-100 text-blue-800' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                2. Ejercicio
              </button>
            </div>
          </div>

          {/* Stepper Panel 1: Learn Step */}
          {levelStep === 'learn' && (
            <div className="space-y-6">
              {/* Sub-steps Indicator (Mini-stepper) */}
              <div className="bg-slate-50 rounded-2xl p-2.5 border border-slate-200/80 flex items-center justify-between gap-4 text-xs font-bold text-slate-600">
                <div className="flex items-center gap-1.5 sm:gap-3 w-full">
                  <button
                    type="button"
                    onClick={() => setLearnSubStep('theory')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all ${
                      learnSubStep === 'theory'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'hover:bg-slate-200/60 text-slate-700 font-bold'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white/20 text-white text-[10px] flex items-center justify-center font-mono">1</span>
                    <span className="hidden sm:inline">Conceptos</span>
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <button
                    type="button"
                    onClick={() => setLearnSubStep('formula')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all ${
                      learnSubStep === 'formula'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'hover:bg-slate-200/60 text-slate-700 font-bold'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white/20 text-white text-[10px] flex items-center justify-center font-mono">2</span>
                    <span className="hidden sm:inline">Explorar Fórmula</span>
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <button
                    type="button"
                    onClick={() => setLearnSubStep('example')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all ${
                      learnSubStep === 'example'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'hover:bg-slate-200/60 text-slate-700 font-bold'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white/20 text-white text-[10px] flex items-center justify-center font-mono">3</span>
                    <span className="hidden sm:inline">Caso Práctico</span>
                  </button>
                </div>
                <div className="shrink-0 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                  {learnSubStep === 'theory' ? 'Paso 1/3' : learnSubStep === 'formula' ? 'Paso 2/3' : 'Paso 3/3'}
                </div>
              </div>

              {/* Theory Step */}
              {learnSubStep === 'theory' && (
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600">
                      Fundamento Académico
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold">⏱ {lesson.estimatedMinutes} min</span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold italic">
                      {lesson.subtitle}
                    </p>

                    <div className="space-y-4 pt-2">
                      {lesson.sections.map((sec, idx) => (
                        <div key={sec.id} className="space-y-1.5 border-l border-slate-200 pl-3">
                          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                            {idx + 1}. {sec.title}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-line font-medium">
                            {sec.content}
                          </p>
                          {sec.katexFormula && (
                            <div className="bg-slate-950 text-white py-3.5 px-3 rounded-xl text-center shadow-inner my-2 overflow-x-auto text-xs font-mono">
                              <BlockMath math={sec.katexFormula} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Navigation footer */}
                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setLearnSubStep('formula')}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1 transition-transform hover:scale-102"
                    >
                      <span>Siguiente: Explorar Fórmula</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Formula Step */}
              {learnSubStep === 'formula' && (
                <div className="space-y-5">
                  <FormulaExplorer
                    latex={selectedLevelNum === 1 ? 'T_{\\text{CPU}} = \\text{NI} \\times \\text{CPI} \\times \\tau' : 
                           selectedLevelNum === 2 ? 'Tiempo_{\\text{total}} = \\left( (N + k - 1) + \\text{Stalls} \\right) \\times \\tau' :
                           'CPI_{\\text{total}} = 0.6 \\times CPI_{\\text{ALU}} + 0.3 \\times CPI_{\\text{Mem}} + 0.1 \\times CPI_{\\text{FPU}}'}
                    variables={getFormulaVariables()}
                    title={`Fórmula del Nivel ${level.number}`}
                  />
                  
                  {/* Navigation footer */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between shadow-3xs">
                    <button
                      type="button"
                      onClick={() => setLearnSubStep('theory')}
                      className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearnSubStep('example')}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1 shadow-xs transition-transform hover:scale-102"
                    >
                      <span>Siguiente: Caso Práctico</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Case Study Step */}
              {learnSubStep === 'example' && (
                <div className="space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1.5">
                      <Brain className="w-4 h-4 text-blue-600" />
                      Ejemplo Resuelto Paso a Paso
                    </h4>

                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs font-sans">
                      <div className="text-[9px] font-bold uppercase text-slate-400 leading-none">
                        Paso {exampleStepIdx + 1} de {guidedSteps.length}: {guidedSteps[exampleStepIdx].what}
                      </div>
                      <div className="text-slate-800 leading-relaxed font-semibold">
                        {guidedSteps[exampleStepIdx].how}
                      </div>
                      {guidedSteps[exampleStepIdx].katex && (
                        <div className="bg-slate-950 text-white py-3 px-2.5 rounded-xl text-center shadow-inner my-2 overflow-x-auto text-[11px] font-mono">
                          <BlockMath math={guidedSteps[exampleStepIdx].katex} />
                        </div>
                      )}
                      <div className="text-[10px] text-slate-500 italic bg-white p-3 rounded-lg border border-slate-100 leading-normal font-medium">
                        <strong>Por qué se hace:</strong> {guidedSteps[exampleStepIdx].why}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        disabled={exampleStepIdx === 0}
                        onClick={() => setExampleStepIdx(prev => prev - 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
                      >
                        Anterior
                      </button>
                      <div className="flex gap-1">
                        {guidedSteps.map((_, i) => (
                          <span 
                            key={i} 
                            className={`w-2 h-2 rounded-full ${
                              exampleStepIdx === i ? 'bg-blue-600' : 'bg-slate-300'
                            }`} 
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        disabled={exampleStepIdx === guidedSteps.length - 1}
                        onClick={() => setExampleStepIdx(prev => prev + 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>

                  {/* Navigation footer */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between shadow-3xs">
                    <button
                      type="button"
                      onClick={() => setLearnSubStep('formula')}
                      className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={handleFinishLesson}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition-transform hover:scale-102"
                    >
                      <span>¡Comenzar Ejercicio Práctico!</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Stepper Panel 2: Practice Workspace */}
          {levelStep === 'practice' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm relative">
              {/* Botón temporal de desarrollo para auto-resolución */}
              <div className="absolute top-3.5 right-5 z-20">
                <button
                  type="button"
                  onClick={() => handleExerciseComplete(100, 1, 0)}
                  className="px-2 py-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-lg text-[9px] font-mono font-bold tracking-wider transition-all uppercase flex items-center gap-1 shadow-3xs"
                  title="Resuelve automáticamente el ejercicio actual"
                >
                  <span>⚡ Auto-Resolver</span>
                </button>
              </div>

              {selectedLevelNum === 1 && exercise.config.dragItems && exercise.config.slots && (
                <DragDropFormula
                  dragItems={exercise.config.dragItems}
                  slots={exercise.config.slots}
                  prompt={exercise.prompt}
                  correctFeedback={exercise.correctFeedback}
                  incorrectFeedback={exercise.incorrectFeedback}
                  hints={exercise.hints}
                  onSubmit={handleExerciseComplete}
                />
              )}

              {selectedLevelNum === 2 && exercise.config.steps && exercise.config.problemData && (
                <StepSorter
                  steps={exercise.config.steps}
                  problemData={exercise.config.problemData}
                  formulaPanel={exercise.config.formulaPanel}
                  prompt={exercise.prompt}
                  correctFeedback={exercise.correctFeedback}
                  incorrectFeedback={exercise.incorrectFeedback}
                  hints={exercise.hints}
                  onSubmit={handleExerciseComplete}
                />
              )}

              {selectedLevelNum === 3 && exercise.config.simulatorConfig && (
                <InteractiveSimulator
                  simulatorConfig={exercise.config.simulatorConfig}
                  prompt={exercise.prompt}
                  correctFeedback={exercise.correctFeedback}
                  incorrectFeedback={exercise.incorrectFeedback}
                  hints={exercise.hints}
                  onSubmit={handleExerciseComplete}
                />
              )}
            </div>
          )}

          {/* LEVEL CELEBRATION MODAL OVERLAY */}
          <AnimatePresence>
            {showCelebration && celebrationData && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs rounded-3xl z-40 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 15 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 15 }}
                  className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-lg w-full text-center space-y-6 shadow-2xl relative overflow-hidden"
                >
                  {/* Decorative confetti look */}
                  <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-blue-100/50 -z-10" />
                  <div className="absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-amber-100/50 -z-10" />
                  
                  <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
                    <Trophy className="w-9 h-9" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-600">
                      DESAFÍO COMPLETADO
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                      ¡Nivel {selectedLevelNum} Superado!
                    </h3>
                  </div>

                  {/* Golden Stars display */}
                  <div className="flex justify-center gap-1.5 py-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-7 h-7 ${
                          i < celebrationData.stars
                            ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-sm animate-pulse'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="text-3xl font-mono font-black text-slate-800">
                    {celebrationData.score}%
                  </div>

                  {/* Report lists */}
                  <div className="text-left bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 max-h-[160px] overflow-y-auto font-sans">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-blue-800 uppercase block tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 animate-pulse" /> Conceptos Dominados
                      </span>
                      {mastered.map((item, idx) => (
                        <div key={idx} className="text-[10px] text-slate-600 leading-normal flex items-start gap-1 font-medium">
                          <span className="text-blue-500 font-extrabold">•</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    {review.length > 0 && (
                      <div className="space-y-1 border-t border-slate-200 pt-2">
                        <span className="text-[9px] font-bold text-amber-800 uppercase block tracking-wider flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Temas a Repasar
                        </span>
                        {review.map((item, idx) => (
                          <div key={idx} className="text-[10px] text-slate-600 leading-normal flex items-start gap-1 font-medium">
                            <span className="text-amber-500 font-extrabold">•</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Stats list */}
                  <div className="grid grid-cols-3 gap-2 font-mono text-center text-[10px] text-slate-500 border-t border-b border-slate-100 py-3">
                    <div>
                      <span className="block font-bold">Intentos</span>
                      <strong className="text-slate-900 text-xs">{celebrationData.attempts}</strong>
                    </div>
                    <div>
                      <span className="block font-bold">Pistas</span>
                      <strong className="text-slate-900 text-xs">{celebrationData.hintsUsedCount} / 3</strong>
                    </div>
                    <div>
                      <span className="block font-bold">Estrellas</span>
                      <strong className="text-amber-600 text-xs font-sans">{celebrationData.stars} ⭐</strong>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCelebration(false)}
                      className="px-4 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reintentar</span>
                    </button>
                    
                    {selectedLevelNum < 3 ? (
                      <button
                        type="button"
                        onClick={handleAdvanceLevel}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 hover:scale-102 active:scale-95 transition-all shadow-md"
                      >
                        <span>Siguiente Nivel</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowCelebration(false)}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Terminar Juego</span>
                      </button>
                    )}
                  </div></motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
};

// Envolvedor visual simple para el icono de alerta de respaldo
const AlertCircle: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
  </svg>
);
