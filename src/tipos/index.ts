export type InstructionType = 'LD' | 'ST' | 'ADD' | 'SUB' | 'MUL' | 'OR' | 'AND' | 'BEQ' | 'NOP';

export type Register = `r${number}`;

export interface Instruction {
  id: string;
  order: number;
  operation: InstructionType;
  destination?: Register;
  sources: Register[];
  latency: number;
  originalText: string;
  description?: string;
}

export type DependencyType = 'RAW' | 'RAR' | 'WAR' | 'WAW';

export interface Dependency {
  id: string;
  fromInstructionId: string;
  toInstructionId: string;
  register: Register;
  type: DependencyType;
  description: string;
}

export interface Level {
  id: string;
  number: number;
  title: string;
  difficulty: 'Fundamentos' | 'Intermedio' | 'Avanzado';
  description: string;
  shortDescription: string;
  requiredScore: number;
  badgeIcon: string;
  themeColor: string;
  topics: string[];
}

export interface LessonSection {
  id: string;
  title: string;
  content: string;
  katexFormula?: string;
  formulaExplanation?: string;
  codeExample?: string;
}

export interface Lesson {
  id: string;
  levelNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  sections: LessonSection[];
  summary: string;
}

export type ExerciseType = 'drag_and_drop_formula' | 'order_steps' | 'simulator_challenge';

export interface DragItem {
  id: string;
  symbol: string;
  label: string;
  description: string;
  type: 'variable' | 'operator' | 'value';
}

export interface FormulaSlot {
  id: string;
  expectedSymbol: string;
  description: string;
}

export interface FormulaStaticPart {
  position: number;
  symbol: string;
}

export interface StepItem {
  id: string;
  text: string;
  math?: string;
  logicalOrder: number; // Orden correcto indexado en 1
  dependencyIds?: string[]; // IDs de los pasos que DEBEN ser colocados antes que este
}

export interface ProblemDataField {
  label: string;
  value: string;
  color: string; // Clase de Tailwind, ej. 'text-blue-600 border-blue-200 bg-blue-50'
}

export interface SimVariable {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
}

export interface ExerciseChallengeQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  justification: string;
}

export interface Exercise {
  id: string;
  levelNumber: number;
  title: string;
  difficulty: 'Fundamentos' | 'Intermedio' | 'Avanzado';
  type: ExerciseType;
  prompt: string;
  correctFeedback: string;
  incorrectFeedback: string;
  hints: string[]; // Exactamente 3 elementos: [conceptual, parcial, auto-colocar/revelar]
  config: {
    // Nivel 1: Configuración del ejercicio de arrastrar y soltar
    dragItems?: DragItem[];
    slots?: FormulaSlot[];
    staticParts?: FormulaStaticPart[];
    targetFormula?: string; // Fórmula LaTeX completa para referencia
    
    // Nivel 2: Configuración del ordenamiento de pasos
    steps?: StepItem[];
    problemData?: ProblemDataField[];
    formulaPanel?: {
      title: string;
      latex: string;
      variables: { symbol: string; meaning: string }[];
    };
    
    // Nivel 3: Configuración del simulador
    simulatorConfig?: {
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
  };
}

export interface ExerciseResult {
  exerciseId: string;
  levelNumber: number;
  correct: boolean;
  score: number;
  attempts: number;
  hintsUsed: number;
  completedAt: string;
}

export interface LevelStats {
  score: number;
  stars: number;
  completed: boolean;
  unlocked: boolean;
  attemptsCount: number;
}

export interface UserProgress {
  completedLessons: string[]; // IDs de las lecciones
  completedLevels: number[]; // Números de nivel
  unlockedLevels: number[]; // Números de nivel
  scoresByLevel: Record<number, number>;
  starsByLevel: Record<number, number>; // Estrellas ganadas por nivel (0-3)
  currentLevel: number;
  streak: number;
  lastStudyDate: string | null;
  totalStudySeconds: number;
  exerciseResults: Record<string, ExerciseResult>;
  userName: string;
}
