import { Lesson } from '../tipos';

export const LESSONS: Lesson[] = [
  {
    id: 'l1',
    levelNumber: 1,
    title: 'La Ecuación Fundamental del Rendimiento',
    subtitle: 'Entendiendo el Tiempo de CPU y sus Tres Factores',
    estimatedMinutes: 6,
    summary: 'Aprende qué determina la velocidad real de un microprocesador y cómo interactúan el software, el compilador y el silicio.',
    sections: [
      {
        id: 'l1-s1',
        title: 'El Tiempo de CPU: La Única Medida Real',
        content: `La velocidad de un procesador no se mide únicamente por sus Gigahertz (GHz). La única métrica objetiva de rendimiento es el Tiempo de CPU: el tiempo real que tarda la máquina en completar un programa.

Este tiempo depende directamente de tres factores que representan diferentes capas del sistema computacional, desde el código fuente hasta los transistores:
1. El Número de Instrucciones (NI) del programa.
2. Los Ciclos promedio por Instrucción (CPI) que toma el hardware ejecutarlas.
3. El período de reloj (t) o duración física de cada ciclo de reloj.`,
      },
      {
        id: 'l1-s2',
        title: 'Los Tres Pilares del Rendimiento',
        content: `Cada factor está influenciado por distintas partes del diseño:

1. Número de Instrucciones (NI): Representa el tamaño de la tarea. Está determinado por el código del programa y el compilador (que traduce el código a lenguaje máquina) y por la Arquitectura del Conjunto de Instrucciones (ISA).

2. Ciclos por Instrucción (CPI): Indica la eficiencia de la microarquitectura. Mide cuántos ciclos de reloj se necesitan en promedio para procesar una instrucción. Los procesadores modernos reducen el CPI usando segmentación y ejecución paralela.

3. Período de Reloj (t): Refleja la tecnología física del chip. Es el tiempo inverso a la frecuencia de reloj (t = 1 / Frecuencia). Un chip a 2 GHz tiene un período t = 0.5 nanosegundos por ciclo. Está limitado por el silicio.`,
        katexFormula: 'Tiempo_{\\text{CPU}} = \\text{NI} \\times \\text{CPI} \\times \\tau',
        formulaExplanation: 'Multiplicando estos tres factores obtenemos el tiempo de ejecución en segundos.',
      },
    ],
  },
  {
    id: 'l2',
    levelNumber: 2,
    title: 'Ganancia de Velocidad en Pipelines con Riesgos',
    subtitle: 'Llenado de Cauce, Stalls y Cálculo de Speedup',
    estimatedMinutes: 8,
    summary: 'Aprende a cuantificar la aceleración (Speedup) obtenida mediante segmentación y cómo afectan los stalls lógicos al rendimiento.',
    sections: [
      {
        id: 'l2-s1',
        title: 'Segmentación (Pipelining) y el Costo de Llenado',
        content: `La segmentación es como una línea de ensamblaje en una fábrica. Dividir la ejecución de instrucciones en etapas (típicamente 5: Búsqueda, Decodificación, Ejecución, Memoria y Escritura) permite procesar múltiples instrucciones simultáneamente.

Sin embargo, el pipeline tiene un costo inicial de llenado:
- La primera instrucción debe pasar por las k etapas del cauce antes de completarse (k ciclos).
- Una vez lleno el cauce, bajo condiciones ideales, se completa una instrucción por cada ciclo adicional.
- Por lo tanto, para ejecutar N instrucciones ideales en un cauce de k etapas, el total de ciclos necesarios es:`,
        katexFormula: '\\text{Ciclos}_{\\text{ideal}} = k + N - 1',
      },
      {
        id: 'l2-s2',
        title: 'El Impacto Real de los Riesgos: Stalls',
        content: `En la realidad, las instrucciones dependen entre sí o compiten por recursos, lo que produce riesgos (hazards). Cuando ocurre un riesgo, el procesador se ve obligado a pausar la emisión de instrucciones introduciendo burbujas o stalls (ciclos de espera).

Cada stall incrementa el tiempo de ejecución del programa. Si un programa experimenta una cantidad de stalls debido a riesgos de datos o estructurales, los ciclos reales de ejecución serán:`,
        katexFormula: '\\text{Ciclos}_{\\text{reales}} = (k + N - 1) + \\text{Stalls}',
      },
      {
        id: 'l2-s3',
        title: 'Cálculo del Speedup (Ganancia de Velocidad)',
        content: `El Speedup (S) mide cuántas veces es más rápido el sistema optimizado (en este caso, segmentado) respecto al sistema base (monociclo o secuencial).

Se calcula dividiendo el tiempo de ejecución en el sistema base entre el tiempo en el sistema optimizado.

En este nivel ordenarás el procedimiento matemático para resolver este flujo lógico, entendiendo cómo cada cálculo intermedio fluye hacia la respuesta final.`,
      },
    ],
  },
  {
    id: 'l3',
    levelNumber: 3,
    title: 'Simulación Microarquitectónica y Toma de Decisiones',
    subtitle: 'Unidades Funcionales, Latencia de Memoria y Ley de Amdahl',
    estimatedMinutes: 10,
    summary: 'Aprende a configurar un procesador real balanceando el costo y el rendimiento, y predice el impacto de tus decisiones sobre el CPI.',
    sections: [
      {
        id: 'l3-s1',
        title: 'Procesadores Superescalares y Ejecución Paralela',
        content: `Los procesadores modernos ejecutan más de una instrucción por ciclo (superescalares) duplicando las unidades de ejecución:
1. ALUs: Para operaciones aritméticas y lógicas de enteros.
2. FPUs: Para operaciones complejas de punto flotante.
3. Unidades de Memoria (LD/ST): Para accesos de lectura/escritura a la RAM.

Sin embargo, agregar más unidades de ejecución no siempre aumenta el rendimiento de forma lineal. Si tu programa hace principalmente operaciones de enteros (ALU), agregar más FPUs no mejorará la velocidad.`,
      },
      {
        id: 'l3-s2',
        title: 'El Cuello de Botella de la Memoria (La Pared de Memoria)',
        content: `El acceso a la memoria RAM es cientos de veces más lento que el procesador. Para evitar esperar, se utilizan memorias caché (L1, L2...). Si los datos necesarios están en caché (Caché Hit), la latencia es mínima (1-2 ciclos). Pero si no están (Caché Miss), el procesador debe esperar a la memoria RAM (una penalización que puede ser de 50 o más ciclos).

El CPI de memoria se ve fuertemente afectado por la tasa de aciertos de caché (L1 Hit Rate):`,
        katexFormula: 'CPI_{\\text{memoria}} = \\frac{1}{N_{\\text{unidades\\_mem}}} + (1 - L1_{\\text{hit}}) \\times \\text{Penalización}',
      },
      {
        id: 'l3-s3',
        title: 'La Ley de Amdahl y el Retorno Decreciente',
        content: `La Ley de Amdahl establece que la mejora de rendimiento que se puede obtener al optimizar una parte de un sistema está limitada por la fracción de tiempo que se utiliza dicha parte.

Por ejemplo, si duplicas las unidades ALU pero tu CPI de memoria sigue siendo enorme debido a fallos de caché, el rendimiento general se estancará. En el simulador práctico ajustarás estas variables físicas para diseñar el chip óptimo bajo un escenario con requerimientos específicos.`,
      },
    ],
  },
];
