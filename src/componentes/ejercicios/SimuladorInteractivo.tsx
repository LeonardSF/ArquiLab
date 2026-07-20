import React, { useState, useEffect } from 'react';
import { SimVariable, ExerciseChallengeQuestion } from '../../tipos';
import { Settings, Play, CheckCircle, RotateCcw, AlertTriangle, Cpu, TrendingUp, HelpCircle, Activity, Lightbulb } from 'lucide-react';
import { InlineMath } from 'react-katex';
import { motion, AnimatePresence } from 'framer-motion';

interface InteractiveSimulatorProps {
  simulatorConfig: {
    variables: SimVariable[];
    targetScenario: string;
    distractorQuestion: ExerciseChallengeQuestion;
    reflectionQuestion: {
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    };
  };
  prompt: string;
  correctFeedback: string;
  incorrectFeedback: string;
  hints: string[];
  onSubmit: (score: number, attempts: number, hintsUsed: number) => void;
}

export const InteractiveSimulator: React.FC<InteractiveSimulatorProps> = ({
  simulatorConfig,
  prompt,
  correctFeedback,
  incorrectFeedback,
  hints,
  onSubmit,
}) => {
  const { targetScenario, distractorQuestion, reflectionQuestion } = simulatorConfig;

  // Estado de parámetros
  const [freq, setFreq] = useState(1.0);
  const [alu, setAlu] = useState(1);
  const [mem, setMem] = useState(1);
  const [fpu, setFpu] = useState(1);
  const [l1, setL1] = useState(80);

  // Estado del desafío
  const [prediction, setPrediction] = useState<string>('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [simRunComplete, setSimRunComplete] = useState(false);

  // Estado de gamificación y comprobación
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(100);
  const [hintsUsed, setHintsUsed] = useState<number[]>([]);
  const [showHintIndex, setShowHintIndex] = useState<number | null>(null);
  
  // Estado de cuestionarios
  const [selectedDistractorIdx, setSelectedDistractorIdx] = useState<number | null>(null);
  const [distractorChecked, setDistractorChecked] = useState(false);
  
  const [selectedReflectionIdx, setSelectedReflectionIdx] = useState<number | null>(null);
  const [reflectionChecked, setReflectionChecked] = useState(false);
  
  const [overallSuccess, setOverallSuccess] = useState<boolean | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Cálculos
  const cpiALU = 1.0 / alu;
  const missRate = (100 - l1) / 100;
  const cpiMem = (1.0 / mem) + (missRate * 50); // Penalización por miss = 50 ciclos
  const cpiFPU = 3.0 / fpu; // Latencia base de FPU = 3
  
  // Mezcla del programa: 60% ALU, 30% MEM, 10% FPU
  const cpiTotal = (0.6 * cpiALU) + (0.3 * cpiMem) + (0.1 * cpiFPU);
  const cycleTimeNs = 1.0 / freq;
  
  // T_sim = 1000 instrucciones * cpiTotal * cycleTime
  const simTimeNs = 1000 * cpiTotal * cycleTimeNs;
  
  // Aceleración en comparación con la base (Tiempo base = 12000 ns)
  const speedup = 12000 / simTimeNs;

  // Cálculos de costo de silicio
  // Frecuencia: +0.5 GHz cuesta +2 unidades por encima de 1.0 GHz
  const freqCost = ((freq - 1.0) / 0.5) * 1.5; // ej. 1.0=0, 1.5=1.5, 2.0=3, 2.5=4.5, 3.0=6
  const aluCost = alu * 1;
  const memCost = mem * 2;
  const fpuCost = fpu * 2;
  let l1Cost = 0;
  if (l1 === 90) l1Cost = 3;
  else if (l1 >= 92 && l1 <= 96) l1Cost = 4.5;
  else if (l1 > 96) l1Cost = 6;
  
  const totalCost = freqCost + aluCost + memCost + fpuCost + l1Cost;
  const isCostExceeded = totalCost > 10;

  // Maneja el reinicio de parámetros
  const handleResetParams = () => {
    setFreq(1.0);
    setAlu(1);
    setMem(1);
    setFpu(1);
    setL1(80);
    setSimRunComplete(false);
    setIsSimulating(false);
    setSimProgress(0);
    setPrediction('');
    setSelectedDistractorIdx(null);
    setDistractorChecked(false);
    setSelectedReflectionIdx(null);
    setReflectionChecked(false);
    setOverallSuccess(null);
  };

  // Ejecutar la simulación con una microanimación
  const handleRunSimulation = () => {
    if (!prediction || isNaN(parseFloat(prediction))) {
      alert("Por favor, introduce tu predicción de Speedup antes de simular.");
      return;
    }
    
    setIsSimulating(true);
    setSimProgress(0);
    setSimRunComplete(false);
  };

  useEffect(() => {
    if (isSimulating) {
      const interval = setInterval(() => {
        setSimProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsSimulating(false);
            setSimRunComplete(true);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isSimulating]);

  // Comprobar Resultados Finales
  const handleVerifyChallenge = () => {
    setAttempts(prev => prev + 1);

    // Validar que la predicción esté dentro de un margen de error del 15% del speedup real
    const userPredVal = parseFloat(prediction);
    const actualSpeedup = speedup;
    const errorMargin = Math.abs(userPredVal - actualSpeedup) / actualSpeedup;
    const isPredictionClose = errorMargin <= 0.15;

    // Validar que se cumpla la restricción de costo
    const isCostOk = totalCost <= 10;

    // Validar las respuestas seleccionadas para ambas preguntas
    const isDistractorOk = selectedDistractorIdx === distractorQuestion.correctIndex;
    const isReflectionOk = selectedReflectionIdx === reflectionQuestion.correctIndex;

    const allPassed = isPredictionClose && isCostOk && isDistractorOk && isReflectionOk;

    if (allPassed) {
      setOverallSuccess(true);
      setFeedbackMsg(correctFeedback);
      onSubmit(score, attempts + 1, hintsUsed.length);
    } else {
      setOverallSuccess(false);
      
      let msg = '';
      if (!isCostOk) {
        msg += 'Restricción de Silicio: Tu diseño excede las 10 unidades presupuestadas. ¡El chip no es viable! ';
      } else if (!isPredictionClose) {
        msg += `Predicción Incorrecta: Tu predicción de ${userPredVal}x difiere del Speedup real del simulador (${actualSpeedup.toFixed(2)}x). `;
      } else if (!isDistractorOk) {
        msg += 'Pregunta de Selección: No has identificado el cuello de botella correcto en la arquitectura base. ';
      } else if (!isReflectionOk) {
        msg += 'Pregunta de Reflexión: Revisa tu comprensión sobre la saturación de ALUs y la Ley de Amdahl. ';
      }
      
      setFeedbackMsg(msg || incorrectFeedback);
      setScore(prev => Math.max(10, prev - 15));
    }
  };

  // Pistas
  const handleUseHint = (hintIdx: number) => {
    if (hintsUsed.includes(hintIdx)) {
      setShowHintIndex(hintIdx);
      return;
    }

    setHintsUsed(prev => [...prev, hintIdx]);
    setShowHintIndex(hintIdx);
    setScore(prev => Math.max(10, prev - (hintIdx === 0 ? 5 : hintIdx === 1 ? 15 : 30)));

    if (hintIdx === 2) {
      // Auto-colocar configuración óptima
      setFreq(2.0);
      setAlu(2);
      setMem(1);
      setFpu(1);
      setL1(90);
      // Auto-colocar predicción
      // Para Freq=2.0 GHz, ALU=2, Mem=1, FPU=1, L1=90%
      // cpiALU = 0.5, cpiMem = 1.0 + 0.10*50 = 6.0, cpiFPU = 3.0
      // cpiTotal = 0.6*0.5 + 0.3*6.0 + 0.1*3.0 = 0.3 + 1.8 + 0.3 = 2.4
      // Tiempo = 1000 * 2.4 * 0.5 ns = 1200 ns.
      // Speedup = 12000 / 1200 = 10.0x.
      // Configuración propuesta por el cliente: Freq = 2.5, ALU = 2, Mem = 2, FPU = 1, L1 = 96%
      // El Speedup es ~22.22x. Vamos a pre-rellenar la predicción de la configuración del cliente:
      setPrediction("22.2");
      setSelectedDistractorIdx(distractorQuestion.correctIndex);
      setSelectedReflectionIdx(reflectionQuestion.correctIndex);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner de Puntaje y Cabecera */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-500" /> Nivel Avanzado: Simulación y Toma de Decisiones
          </span>
          <p className="text-xs text-slate-300 font-semibold leading-relaxed font-sans">
            {prompt}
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

      {/* Descripción del Escenario */}
      <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl p-5 text-xs sm:text-sm font-medium space-y-3 font-sans leading-relaxed">
        <div className="font-extrabold flex items-center gap-1.5 text-blue-950 uppercase text-xs tracking-wider">
          <TrendingUp className="w-4 h-4 text-blue-600" /> Reto de Diseño Microarquitectónico
        </div>
        <p>{targetScenario}</p>
        <div className="p-3 bg-white/70 rounded-xl border border-blue-100 flex flex-wrap gap-4 text-slate-800 text-[11px] font-bold">
          <div>ALU Peso: <span className="text-blue-700">60%</span></div>
          <div>Memoria Peso: <span className="text-blue-700">30%</span></div>
          <div>FPU Peso: <span className="text-blue-700">10%</span></div>
          <div className="text-rose-700 border-l border-slate-300 pl-4">Presupuesto Silicio Máximo: 10 unidades</div>
        </div>
      </div>

      {/* Cuadrícula: Controles izquierdos, Diagrama de chip derecho y Resultados */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Columna de controles */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-3xs space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1">
              <Settings className="w-4 h-4 text-slate-500" /> Panel de Ajuste Físico
            </h4>

            {/* Control deslizante 1: Frecuencia */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Frecuencia de Reloj</span>
                <span className="font-mono text-blue-600 font-extrabold">{freq.toFixed(1)} GHz</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="3.0"
                step="0.5"
                value={freq}
                onChange={(e) => { setFreq(parseFloat(e.target.value)); setSimRunComplete(false); }}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[9px] text-slate-400 font-semibold block">Costo de Silicio: {freqCost.toFixed(1)} unidades</span>
            </div>

            {/* Control deslizante 2: Unidades ALU */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Unidades ALU (Enteros)</span>
                <span className="font-mono text-blue-600 font-extrabold">{alu} ALU</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                step="1"
                value={alu}
                onChange={(e) => { setAlu(parseInt(e.target.value, 10)); setSimRunComplete(false); }}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[9px] text-slate-400 font-semibold block">Costo de Silicio: {aluCost} unidades ($1/u)</span>
            </div>

            {/* Control deslizante 3: Unidades de memoria */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Unidades de Memoria (LD/ST)</span>
                <span className="font-mono text-blue-600 font-extrabold">{mem} Mem</span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                step="1"
                value={mem}
                onChange={(e) => { setMem(parseInt(e.target.value, 10)); setSimRunComplete(false); }}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[9px] text-slate-400 font-semibold block">Costo de Silicio: {memCost} unidades ($2/u)</span>
            </div>

            {/* Control deslizante 4: Unidades FPU */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Unidades FPU (Punto Flotante)</span>
                <span className="font-mono text-blue-600 font-extrabold">{fpu} FPU</span>
              </div>
              <input
                type="range"
                min="1"
                max="2"
                step="1"
                value={fpu}
                onChange={(e) => { setFpu(parseInt(e.target.value, 10)); setSimRunComplete(false); }}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[9px] text-slate-400 font-semibold block">Costo de Silicio: {fpuCost} unidades ($2/u)</span>
            </div>

            {/* Control deslizante 5: Caché L1 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Aciertos Caché L1 (L1 Hit Rate)</span>
                <span className="font-mono text-blue-600 font-extrabold">{l1}% aciertos</span>
              </div>
              <input
                type="range"
                min="80"
                max="98"
                step="2"
                value={l1}
                onChange={(e) => { setL1(parseInt(e.target.value, 10)); setSimRunComplete(false); }}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-[9px] text-slate-400 font-semibold block">
                Costo: L1 80%=0, L1 90%=3, L1 96%=4.5, L1 98%=6 unidades
              </span>
            </div>
          </div>
        </div>

        {/* Diagrama de chip y Columna de salida */}
        <div className="lg:col-span-6 space-y-5">
          
          {/* Diseño del diagrama de CPU */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" /> Diagrama del Chip en Tiempo Real
              </h4>
              <div className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                isCostExceeded ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
              }`}>
                Silicio: {totalCost.toFixed(1)} / 10 u
              </div>
            </div>

            {/* Representación en cuadrícula física de las unidades de ejecución del chip */}
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 grid grid-cols-3 gap-2.5 min-h-[160px] items-center text-center">
              
              {/* Renderizado de la unidad ALU */}
              <div className="space-y-1.5 border border-slate-800 rounded-lg p-2 bg-slate-900/60">
                <span className="text-[9px] font-bold uppercase text-slate-400 block">ALU ({alu})</span>
                <div className="flex flex-wrap gap-1 justify-center">
                  {Array.from({ length: alu }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={isSimulating ? { scale: [1, 1.15, 1], backgroundColor: ['#6366f1', '#4338ca', '#6366f1'] } : {}}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      className="w-5 h-5 rounded bg-indigo-600 border border-indigo-500 flex items-center justify-center font-mono text-[9px] font-bold text-white shadow-sm"
                    >
                      A
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Unidad de ejecución de memoria y Acierto de caché */}
              <div className="space-y-1.5 border border-slate-800 rounded-lg p-2 bg-slate-900/60">
                <span className="text-[9px] font-bold uppercase text-slate-400 block">MEM ({mem})</span>
                <div className="flex flex-col gap-1.5 items-center">
                  <div className="flex gap-1 justify-center">
                    {Array.from({ length: mem }).map((_, i) => (
                      <motion.div
                        key={i}
                        animate={isSimulating ? { scale: [1, 1.15, 1], backgroundColor: ['#3b82f6', '#1d4ed8', '#3b82f6'] } : {}}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                        className="w-5 h-5 rounded bg-blue-600 border border-blue-500 flex items-center justify-center font-mono text-[9px] font-bold text-white shadow-sm"
                      >
                        M
                      </motion.div>
                    ))}
                  </div>
                  <span className="text-[8px] font-semibold text-slate-300 bg-blue-950/60 px-1 rounded block">
                    Caché L1: {l1}%
                  </span>
                </div>
              </div>

              {/* Renderizado de la unidad FPU */}
              <div className="space-y-1.5 border border-slate-800 rounded-lg p-2 bg-slate-900/60">
                <span className="text-[9px] font-bold uppercase text-slate-400 block">FPU ({fpu})</span>
                <div className="flex flex-wrap gap-1 justify-center">
                  {Array.from({ length: fpu }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={isSimulating ? { scale: [1, 1.15, 1], backgroundColor: ['#0ea5e9', '#0369a1', '#0ea5e9'] } : {}}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.3 }}
                      className="w-5 h-5 rounded bg-sky-500 border border-sky-400 flex items-center justify-center font-mono text-[9px] font-bold text-white shadow-sm"
                    >
                      F
                    </motion.div>
                  ))}
                </div>
              </div>

            </div>

            {/* Tarjeta de advertencia visual de costo de silicio excedido */}
            {isCostExceeded && (
              <div className="bg-rose-500/20 border border-rose-500/30 p-3 rounded-xl flex items-start gap-2.5 text-xs text-rose-200">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-extrabold text-rose-300">¡Presupuesto de Silicio Excedido!</strong>
                  <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                    Un costo superior a 10 unidades es inviable físicamente para la oblea debido a densidad térmica y área del encapsulado.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Panel de tabla de resultados */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3.5">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-1.5 flex items-center justify-between">
              <span>Métricas de Simulación Intermedias</span>
              <span className="font-mono text-[10px] text-slate-400 font-bold">1000 instrucciones</span>
            </h4>

            {/* Actualización de la fórmula matemática en tiempo real */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl overflow-x-auto text-[11px] font-mono text-center">
              <div className="text-[9px] font-bold uppercase text-slate-400 mb-1">Ecuación CPI Promedio Pluggada</div>
              <InlineMath math={`CPI = 0.6 \\times \\frac{1}{${alu}} + 0.3 \\times \\left( \\frac{1}{${mem}} + ${missRate.toFixed(2)} \\times 50 \\right) + 0.1 \\times \\frac{3}{${fpu}}`} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-700">
                <span>CPI de ALU Promedio:</span>
                <span className="font-mono font-bold text-slate-900">{cpiALU.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-700">
                <span>CPI de Memoria Promedio:</span>
                <span className="font-mono font-bold text-slate-900">{cpiMem.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-700">
                <span>CPI de FPU Promedio:</span>
                <span className="font-mono font-bold text-slate-900">{cpiFPU.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold border-t border-slate-100 pt-2 text-slate-900">
                <span>CPI Promedio Total:</span>
                <span className="font-mono text-blue-600 font-extrabold">{cpiTotal.toFixed(3)} ciclos/inst</span>
              </div>
              
              <div className="flex justify-between text-xs font-bold pt-1 text-slate-900 border-t border-slate-100">
                <span>Tiempo de Ejecución Simulado:</span>
                <span className="font-mono text-cyan-600 font-extrabold">{simTimeNs.toFixed(1)} ns</span>
              </div>
              
              <div className="flex justify-between text-xs font-bold pt-1 text-slate-900">
                <span>Ganancia de Rendimiento (Speedup):</span>
                <span className="font-mono text-cyan-700 font-black bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                  {speedup.toFixed(2)}x
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Parte del desafío: Entrada de predicción e Disparador de ejecución de simulación */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
          Etapa 1 del Reto: Ingresar Predicción
        </h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed font-sans">
          El cliente quiere saber el Speedup de su configuración específica: <strong>Freq = 2.5 GHz, ALU = 2, Mem = 2, FPU = 1, L1 = 96%</strong>. 
          Realiza los cálculos correspondientes e ingresa el Speedup resultante (esperado: ~22.22x). 
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-1/2 space-y-1">
            <label htmlFor="pred-speedup" className="text-xs font-bold text-slate-700 block">Predicción de Speedup (Ej: 22.2)</label>
            <input
              id="pred-speedup"
              type="text"
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              placeholder="Ingresa un valor numérico"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="w-full sm:w-1/2 pt-4 sm:pt-0">
            <button
              type="button"
              disabled={isSimulating}
              onClick={handleRunSimulation}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
            >
              <Play className="w-4 h-4" />
              {isSimulating ? `Simulando... ${simProgress}%` : 'Ejecutar Simulación en Hardware'}
            </button>
          </div>
        </div>

        {/* Animador de la barra de progreso de simulación */}
        {isSimulating && (
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${simProgress}%` }}
              className="bg-blue-600 h-full rounded-full"
            />
          </div>
        )}

        {/* Tarjeta de análisis de resultados de predicción */}
        {simRunComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">Resultados de Simulación vs Predicción</h4>
              <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                Con tu configuración propuesta, el Tiempo total de ejecución es de <span className="font-extrabold text-slate-900">{simTimeNs.toFixed(1)} ns</span>, lo cual rinde un Speedup de <span className="font-extrabold text-cyan-700 font-mono">{speedup.toFixed(2)}x</span> respecto al procesador base.
              </p>
            </div>

            <div className="flex gap-4 font-mono text-center shrink-0">
              <div className="bg-white px-3.5 py-2 border border-slate-200 rounded-xl">
                <span className="text-[10px] text-slate-500 block font-semibold">Tu Predicción</span>
                <span className="text-base font-extrabold text-blue-700">{prediction}x</span>
              </div>
              <div className="bg-white px-3.5 py-2 border border-slate-200 rounded-xl">
                <span className="text-[10px] text-slate-500 block font-semibold">Valor Real</span>
                <span className="text-base font-extrabold text-cyan-700">{speedup.toFixed(2)}x</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Parte 2: Tarjeta de pregunta distractoras */}
      {simRunComplete && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4"
        >
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <HelpCircle className="w-4.5 h-4.5 text-blue-600" />
            Etapa 2: Pregunta de Selección de Datos & Justificación
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
            {distractorQuestion.question}
          </p>

          <div className="space-y-2">
            {distractorQuestion.options.map((opt, i) => {
              const isSelected = selectedDistractorIdx === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={distractorChecked}
                  onClick={() => setSelectedDistractorIdx(i)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-950 ring-1 ring-blue-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{opt}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                  }`}>
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedDistractorIdx !== null && (
            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setDistractorChecked(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Comprobar Selección
              </button>
              
              {distractorChecked && (
                <div className={`text-xs font-bold ${
                  selectedDistractorIdx === distractorQuestion.correctIndex ? 'text-blue-700' : 'text-rose-700'
                }`}>
                  {selectedDistractorIdx === distractorQuestion.correctIndex 
                    ? `¡Correcto! Justificación: ${distractorQuestion.justification}`
                    : 'Incorrecto. Vuelve a examinar el CPI de memoria en el sistema base.'}
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* Parte 3: Tarjeta de pregunta de reflexión */}
      {simRunComplete && distractorChecked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4"
        >
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <HelpCircle className="w-4.5 h-4.5 text-blue-600" />
            Etapa 3: Pregunta de Reflexión Académica (Ley de Amdahl)
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
            {reflectionQuestion.question}
          </p>

          <div className="space-y-2">
            {reflectionQuestion.options.map((opt, i) => {
              const isSelected = selectedReflectionIdx === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={reflectionChecked}
                  onClick={() => setSelectedReflectionIdx(i)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-950 ring-1 ring-blue-600'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{opt}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                  }`}>
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedReflectionIdx !== null && (
            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setReflectionChecked(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Comprobar Reflexión
              </button>
              
              {reflectionChecked && (
                <div className={`text-xs font-bold ${
                  selectedReflectionIdx === reflectionQuestion.correctIndex ? 'text-blue-700' : 'text-rose-700'
                }`}>
                  {selectedReflectionIdx === reflectionQuestion.correctIndex 
                    ? `¡Excelente! ${reflectionQuestion.explanation}`
                    : 'Incorrecto. Considera cómo afecta optimizar un solo elemento si los demás no cambian.'}
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* Panel de Pistas Progresivas */}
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
            Pista 1: Explicación L1 (-5 pts)
          </button>
          <button
            type="button"
            onClick={() => handleUseHint(1)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              hintsUsed.includes(1) ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-white border-slate-200'
            }`}
          >
            Pista 2: Cálculo CPI promedio (-15 pts)
          </button>
          <button
            type="button"
            onClick={() => handleUseHint(2)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              hintsUsed.includes(2) ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-white border-slate-200'
            }`}
          >
            Pista 3: Configurar y Resolver todo (-30 pts)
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

      {/* Acciones de Envío */}
      {simRunComplete && distractorChecked && reflectionChecked && (
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleResetParams}
            className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Simulación
          </button>

          <button
            type="button"
            onClick={handleVerifyChallenge}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <CheckCircle className="w-4 h-4" /> Comprobar Resultados del Reto
          </button>
        </div>
      )}

      {/* Tarjeta de Retroalimentación Final */}
      {overallSuccess !== null && (
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all duration-300 flex items-start gap-4 ${
            overallSuccess
              ? 'bg-cyan-50 border-cyan-200 text-cyan-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {overallSuccess ? (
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
              {overallSuccess ? '¡Reto Completado con Éxito!' : 'Reto No Superado'}
            </h4>
            <p className="text-xs text-slate-800 font-medium leading-relaxed">
              {feedbackMsg}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
