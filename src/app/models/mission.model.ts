export type MissionKey = 'letters' | 'shift' | 'spacebar' | 'accents' | 'monkeytype';

export interface Mission {
  id: number;
  key: MissionKey;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  order: number;
  difficulty: 'Fácil' | 'Médio' | 'Difícil' | 'Desafio';
  items: string[];
}