import { Exercise } from '../tipos';

export const EXERCISES: Exercise[] = [
  // ==================== NIVEL 1: CONSTRUYE LA FÓRMULA ====================
  {
    id: 'ex-level-1',
    levelNumber: 1,
    title: 'La Ecuación Fundamental del Tiempo de CPU',
    difficulty: 'Fundamentos',
    type: 'drag_and_drop_formula',
    prompt: 'Arrastra cada variable, operador y valor al lugar correcto para construir la fórmula que calcula el tiempo total de ejecución de un programa en la CPU.',
    correctFeedback: '¡Excelente! Has construido la fórmula correctamente. El Tiempo de CPU se calcula como el producto del Número de Instrucciones (NI) ejecutadas, el promedio de Ciclos por Instrucción (CPI) de la microarquitectura, y el período del ciclo de reloj (t) del hardware.',
    incorrectFeedback: 'No es del todo correcto. Revisa la relación de igualdad y el orden de los componentes. El tiempo total es el producto de las instrucciones, sus ciclos y la duración de cada ciclo.',
    hints: [
      'El rendimiento físico se mide en segundos de tiempo de ejecución. Por lo tanto, el Tiempo de CPU (T_CPU) debe ser la variable resultante en el lado izquierdo de la igualdad (=).',
      'El número total de ciclos de reloj necesarios para ejecutar el programa es igual a multiplicar cuántas instrucciones tiene (NI) por cuántos ciclos toma cada una en promedio (CPI). Coloca "T_CPU = NI × CPI..."',
      'Para obtener el tiempo final en segundos, debemos multiplicar el total de ciclos por la duración física de cada ciclo (t). Colocaremos la primera pieza (T_CPU) por ti.'
    ],
    config: {
      targetFormula: 'T_{\\text{CPU}} = \\text{NI} \\times \\text{CPI} \\times \\tau',
      slots: [
        { id: 'slot-1', expectedSymbol: 'T_CPU', description: 'Tiempo de CPU' },
        { id: 'slot-2', expectedSymbol: '=', description: 'Igualdad' },
        { id: 'slot-3', expectedSymbol: 'NI', description: 'Número de Instrucciones' },
        { id: 'slot-4', expectedSymbol: '×', description: 'Multiplicación' },
        { id: 'slot-5', expectedSymbol: 'CPI', description: 'Ciclos por Instrucción' },
        { id: 'slot-6', expectedSymbol: '×', description: 'Multiplicación' },
        { id: 'slot-7', expectedSymbol: 'τ', description: 'Período del Ciclo de Reloj' }
      ],
      dragItems: [
        { id: 'item-1', symbol: 'T_CPU', label: 'T_CPU', description: 'Tiempo de CPU (segundos por programa)', type: 'variable' },
        { id: 'item-2', symbol: '=', label: '=', description: 'Signo de igualdad o asignación', type: 'operator' },
        { id: 'item-3', symbol: 'NI', label: 'NI', description: 'Número de Instrucciones ejecutadas', type: 'variable' },
        { id: 'item-4', symbol: '×', label: '×', description: 'Multiplicación aritmética', type: 'operator' },
        { id: 'item-5', symbol: 'CPI', label: 'CPI', description: 'Ciclos de reloj promedio por Instrucción', type: 'variable' },
        { id: 'item-6', symbol: '×', label: '×', description: 'Multiplicación aritmética', type: 'operator' },
        { id: 'item-7', symbol: 'τ', label: 'τ', description: 'Período de reloj (nanosegundos por ciclo)', type: 'variable' }
      ]
    }
  },

  // ==================== NIVEL 2: RESUELVE EL PROCESO ====================
  {
    id: 'ex-level-2',
    levelNumber: 2,
    title: 'Secuencia de Rendimiento Segmentado con Penalizaciones',
    difficulty: 'Intermedio',
    type: 'order_steps',
    prompt: 'Un programa de N = 1000 instrucciones se ejecuta en un procesador segmentado de k = 5 etapas. Debido a dependencias de datos, el programa experimenta 150 stalls de 1 ciclo cada uno. La frecuencia del procesador es de 500 MHz (período de reloj t = 2 ns). Calcula el Tiempo de Ejecución total. Ordena las tarjetas de resolución de arriba a abajo.',
    correctFeedback: '¡Perfecto! Has ordenado los pasos de resolución de manera lógica y coherente. Observa cómo el resultado de calcular los ciclos ideales (1004) fluye al cálculo de los ciclos reales al sumarle los stalls (1154), y estos ciclos reales son multiplicados finalmente por el ciclo de reloj (2 ns) para obtener el tiempo físico final de 2308 ns.',
    incorrectFeedback: 'Hay un error en la secuencia lógica del procedimiento. Recuerda que no puedes calcular los ciclos reales sin antes determinar los ciclos ideales, ni calcular el tiempo final en segundos sin conocer el total de ciclos reales.',
    hints: [
      'El primer paso siempre consiste en recopilar la información dada en el enunciado y asociarla a sus respectivas variables algebraicas.',
      'Antes de considerar los stalls lógicos, debemos determinar cuántos ciclos teóricos requeriría el pipeline para ejecutar las instrucciones en condiciones perfectas (N + k - 1).',
      'El tiempo físico en nanosegundos es el último paso matemático. Requiere multiplicar el total de ciclos reales acumulados por la duración de cada ciclo (t = 2 ns).'
    ],
    config: {
      problemData: [
        { label: 'Instrucciones (N)', value: '1000 instrucciones', color: 'text-cyan-700 bg-cyan-50 border-cyan-200' },
        { label: 'Etapas de Segmentación (k)', value: '5 etapas', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
        { label: 'Burbujas / Stalls', value: '150 stalls de 1 ciclo', color: 'text-sky-700 bg-sky-50 border-sky-200' },
        { label: 'Frecuencia / Reloj (t)', value: '500 MHz (t = 2 ns)', color: 'text-blue-700 bg-blue-50 border-blue-200' }
      ],
      formulaPanel: {
        title: 'Formularios del Pipeline con Stalls',
        latex: 'Tiempo_{\\text{total}} = ( (N + k - 1) + \\text{Stalls} ) \\times \\tau',
        variables: [
          { symbol: 'N', meaning: 'Número de instrucciones' },
          { symbol: 'k', meaning: 'Profundidad del cauce o etapas' },
          { symbol: 'Stalls', meaning: 'Ciclos de penalización acumulados' },
          { symbol: 'τ', meaning: 'Duración de un ciclo de reloj (1 / Freq)' }
        ]
      },
      steps: [
        {
          id: 'step-2-1',
          text: 'Extraer y organizar las variables físicas descritas en el enunciado: N = 1000 instrucciones, k = 5 etapas, Stalls = 150, t = 2 ns.',
          math: 'N = 1000, \\; k = 5, \\; Stalls = 150 \\text{ ciclos}, \\; \\tau = 2\\text{ ns}',
          logicalOrder: 1,
          dependencyIds: []
        },
        {
          id: 'step-2-2',
          text: 'Calcular los ciclos de reloj teóricos que tomaría el cauce en condiciones ideales (sin colisiones): Ciclos_ideales = N + k - 1.',
          math: 'Ciclos_{ideal} = N + k - 1 = 1000 + 5 - 1 = 1004 \\text{ ciclos}',
          logicalOrder: 2,
          dependencyIds: ['step-2-1']
        },
        {
          id: 'step-2-3',
          text: 'Sumar las penalizaciones lógicas por stalls a los ciclos ideales para obtener los ciclos de reloj reales: Ciclos_reales = Ciclos_ideales + Stalls.',
          math: 'Ciclos_{reales} = Ciclos_{ideal} + Stalls = 1004 + 150 = 1154 \\text{ ciclos}',
          logicalOrder: 3,
          dependencyIds: ['step-2-2']
        },
        {
          id: 'step-2-4',
          text: 'Calcular el tiempo físico final en nanosegundos multiplicando los ciclos de reloj reales por el período de reloj (t).',
          math: 'Tiempo_{total} = Ciclos_{reales} \\times \\tau = 1154 \\times 2\\text{ ns} = 2308\\text{ ns}',
          logicalOrder: 4,
          dependencyIds: ['step-2-3']
        },
        {
          id: 'step-2-5',
          text: 'Interpretar el resultado en unidades estándar: el procesador requiere 2.308 microsegundos en completar el programa.',
          math: 'Tiempo_{total} = 2.308 \\, \\mu\\text{s}',
          logicalOrder: 5,
          dependencyIds: ['step-2-4']
        }
      ]
    }
  },

  // ==================== NIVEL 3: SIMULA Y DECIDE ====================
  {
    id: 'ex-level-3',
    levelNumber: 3,
    title: 'Optimización de Chip Superescalar bajo Ley de Amdahl',
    difficulty: 'Avanzado',
    type: 'simulator_challenge',
    prompt: 'Modifica los parámetros físicos del chip, predice el Speedup para la configuración del cliente y toma las decisiones de diseño correctas.',
    correctFeedback: '¡Extraordinario! Has resuelto la optimización de hardware cumpliendo con el presupuesto de costo de silicio de 10 unidades, predicho el Speedup del procesador y justificado la causa del cuello de botella. La Ley de Amdahl demuestra que optimizar solo las ALUs sin atajar la latencia de memoria o de FPU limita severamente la aceleración.',
    incorrectFeedback: 'La optimización o la predicción no es correcta. Recuerda calcular las contribuciones de CPI de cada tipo de instrucción y verificar que la configuración se ajuste a la restricción de costo máximo de 10 unidades.',
    hints: [
      'Para calcular el CPI de memoria, usa: 1 / Unidades_Memoria + (1 - L1_Hit_Rate) * 50. Por ejemplo, a 80% L1 (0.20 fallos) con 1 unidad: 1/1 + 0.20 * 50 = 11.0. ¡Mejorar la caché L1 es de alta prioridad!',
      'Calcula el CPI promedio final multiplicando cada CPI por su peso: CPI = 0.6 * CPI_ALU + 0.3 * CPI_Mem + 0.1 * CPI_FPU. Para Freq = 2.5 GHz, ALU = 2, Mem = 2, FPU = 1, L1 = 96% (fallo = 0.04), el costo es: Freq (2.5 GHz -> +3), ALU (2 -> 2), Mem (2 -> 4), FPU (1 -> 2), L1 (96% -> 5) = 3+2+4+2+5 = 16 (excede costo de 10!). Busca una que cueste <= 10.',
      'Una configuración excelente que cuesta exactamente 10 unidades: Freq = 2.0 GHz (costo 2), ALU = 2 (costo 2), Mem = 1 (costo 2), FPU = 1 (costo 2), Caché L1 = 90% (costo 3) [costo total = 9]. La predicción pedida es para la configuración del cliente: Freq = 2.5 GHz, ALU = 2, Mem = 2, FPU = 1, L1 = 96%, la cual tiene un Speedup de aproximadamente 3.85x.'
    ],
    config: {
      simulatorConfig: {
        targetScenario: 'El cliente "RayTracer Pro" tiene un presupuesto estricto de costo de 10 unidades de silicio. Su programa realiza: 60% ALU (enteros), 30% Memoria y 10% FPU. Su procesador base corre a 1.0 GHz, con 1 ALU, 1 unidad de Memoria, 1 FPU y L1 al 80%, dando un CPI base = 12.0 y Tiempo base = 12000 ns. Diseña una configuración con Costo <= 10 que maximice el Speedup, predice el Speedup del cliente y responde las preguntas.',
        variables: [
          { id: 'freq', label: 'Frecuencia de Reloj', min: 1.0, max: 3.0, step: 0.5, defaultValue: 1.0, unit: 'GHz' },
          { id: 'aluUnits', label: 'Unidades ALU (Enteros)', min: 1, max: 4, step: 1, defaultValue: 1, unit: 'unidades' },
          { id: 'memUnits', label: 'Unidades de Memoria (LD/ST)', min: 1, max: 3, step: 1, defaultValue: 1, unit: 'unidades' },
          { id: 'fpuUnits', label: 'Unidades FPU (Punto Flotante)', min: 1, max: 2, step: 1, defaultValue: 1, unit: 'unidades' },
          { id: 'l1HitRate', label: 'Tasa de Aciertos Caché L1', min: 80, max: 98, step: 2, defaultValue: 80, unit: '%' }
        ],
        distractorQuestion: {
          question: '¿Cuál es el factor limitante principal (cuello de botella) si mantenemos las unidades funcionales al mínimo pero aumentamos la frecuencia de reloj a 3.0 GHz sin mejorar la caché?',
          options: [
            '(Recomendado) Los accesos a memoria (RAM), debido a que el CPI de memoria con 80% de aciertos domina el 90% del tiempo del procesador.',
            'La FPU, ya que las operaciones de coma flotante tienen una latencia implícita de 3 ciclos.',
            'El número de instrucciones de la ALU, dado que representan el 60% del programa.'
          ],
          correctIndex: 0,
          justification: 'Al mantener la caché al 80%, el 20% de las instrucciones de memoria causan fallos hacia la RAM con penalización de 50 ciclos. Esto eleva el CPI de memoria a 11.0. Dado que la memoria es el 30% de las instrucciones, añade 3.3 al CPI total, anulando cualquier ganancia por frecuencia de reloj.'
        },
        reflectionQuestion: {
          question: 'Si incrementamos las unidades ALU de 1 a 4 pero dejamos la FPU y la Memoria al mínimo, ¿por qué el Speedup no escala linealmente de 1x a 4x?',
          options: [
            'Debido a la Ley de Amdahl: la mejora de rendimiento de la ALU está limitada por el 40% restante de instrucciones (Memoria y FPU) que siguen siendo lentas.',
            'Porque el compilador no es capaz de vectorizar operaciones en un chip superescalar.',
            'Porque las ALUs consumen demasiados ciclos de reloj de decodificación físicos.'
          ],
          correctIndex: 0,
          explanation: 'Exacto. La Ley de Amdahl explica los rendimientos decrecientes. Optimizar únicamente un componente (ALUs) deja intacto el enorme cuello de botella de los accesos a memoria (fallos de caché) y de las operaciones de coma flotante.'
        }
      }
    }
  }
];
