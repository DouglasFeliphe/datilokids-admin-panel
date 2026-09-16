export interface Assessment {
  id: number;
  studentId: number;
  studentName: string;
  classId: number;
  date: string;
  mode: string;
  ppm: number;
  accuracy: number;
  grade: string;
  hits: number;
  attempts: number;
}

export type AssessmentMode =
  | 'Avaliação'
  | 'Letras Divertidas'
  | 'Super Shift'
  | 'Amigos do Espaço'
  | 'Mestre dos Acentos'
  | 'Digitação Fluida';