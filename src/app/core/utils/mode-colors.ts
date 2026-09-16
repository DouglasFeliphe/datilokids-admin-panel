export type ModeColorClass =
  | 'amber'
  | 'pink'
  | 'sky'
  | 'emerald'
  | 'indigo'
  | 'violet'
  | 'neutral';

const MODE_COLORS: Record<string, ModeColorClass> = {
  'Letras Divertidas': 'amber',
  'Super Shift': 'pink',
  'Amigos do Espaço': 'sky',
  'Mestre dos Acentos': 'emerald',
  'Digitação Fluida': 'indigo',
  Avaliação: 'violet',
};

const MISSION_KEY_COLORS: Record<string, ModeColorClass> = {
  letters: 'amber',
  shift: 'pink',
  spacebar: 'sky',
  accents: 'emerald',
  monkeytype: 'indigo',
};

export function modeColor(mode: string): ModeColorClass {
  return MODE_COLORS[mode] ?? 'neutral';
}

export function missionKeyColor(key: string): ModeColorClass {
  return MISSION_KEY_COLORS[key] ?? 'neutral';
}