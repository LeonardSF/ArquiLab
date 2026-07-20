export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export const ACHIEVEMENTS_DEF: Achievement[] = [
  {
    id: 'ach-1',
    title: 'Primer Paso en la CPU',
    description: 'Completa exitosamente el Nivel 1: Fundamentos de Instrucciones.',
    iconName: 'Cpu',
    unlocked: false,
  },
  {
    id: 'ach-2',
    title: 'Detector de Riesgos',
    description: 'Identifica correctamente todas las dependencias RAW, RAR, WAR y WAW.',
    iconName: 'ShieldAlert',
    unlocked: false,
  },
  {
    id: 'ach-3',
    title: 'Maestro del Pipeline',
    description: 'Supera el Nivel 3 operando el simulador de segmentación de 5 etapas.',
    iconName: 'Layers',
    unlocked: false,
  },
  {
    id: 'ach-4',
    title: 'Ingeniero Superescalar',
    description: 'Despacha instrucciones en paralelo en el Nivel 4 sin colisiones.',
    iconName: 'Zap',
    unlocked: false,
  },
  {
    id: 'ach-5',
    title: 'Racha de Estudio',
    description: 'Mantén una racha de estudio constante de al menos 3 días.',
    iconName: 'Flame',
    unlocked: false,
  },
  {
    id: 'ach-6',
    title: 'Excelencia Académica',
    description: 'Obtén una calificación de 100% en cualquier nivel o examen.',
    iconName: 'Award',
    unlocked: false,
  },
];
