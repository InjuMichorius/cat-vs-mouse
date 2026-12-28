export type Phase =
  | 'MENU'
  | 'HOW_TO_PLAY'
  | 'SETTINGS'
  | 'LANGUAGE'
  | 'SETUP_PLAYERS'
  | 'SETUP_RULES'
  | 'PLAYER_HIDE_SETUP'
  | 'SEARCHING'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type SoundType = 'beep' | 'chirp' | 'alarm' | 'random';

export type RoundOutcome = 'found' | 'timeUp';

export type ScheduleMode = 'manual' | 15 | 30 | 45 | 60;

export type Language = 'en';

export interface Settings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  language: Language;
}

export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface Rules {
  searchTimeSec: number;
  soundType: SoundType;
  scheduleMode: ScheduleMode;
}

export interface RoundPoints {
  sounds: number;
  hiddenTime: number;
  notFound: number;
  total: number;
}

export interface RoundResult {
  round: number;
  hiderId: string;
  seekerId: string;
  soundsPlayed: number;
  outcome: RoundOutcome;
  durationSec: number;
  points: RoundPoints;
}

export interface GameState {
  phase: Phase;
  players: Player[];
  currentHiderIndex: number;
  currentSeekerIndex: number;
  scheduledMomentsSec: number[];
  soundsPlayedThisRound: number;
  roundResults: RoundResult[];
  rules: Rules;
  settings: Settings;
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SHOW_HOW_TO_PLAY' }
  | { type: 'SHOW_SETTINGS' }
  | { type: 'SHOW_LANGUAGE' }
  | { type: 'BACK' }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<Settings> }
  | { type: 'PROCEED_TO_RULES' }
  | { type: 'PROCEED_TO_HIDE_SETUP' }
  | { type: 'ADD_PLAYER'; name: string }
  | { type: 'REMOVE_PLAYER'; id: string }
  | { type: 'RENAME_PLAYER'; id: string; name: string }
  | { type: 'UPDATE_RULES'; rules: Partial<Rules> }
  | { type: 'ADD_SCHEDULED_MOMENT'; momentSec: number }
  | { type: 'REMOVE_SCHEDULED_MOMENT'; momentSec: number }
  | { type: 'LOCK_SCHEDULED_MOMENTS' }
  | { type: 'RECORD_SOUND' }
  | { type: 'FINISH_ROUND'; outcome: RoundOutcome; durationSec?: number; finderId?: string }
  | { type: 'NEXT_TURN' }
  | { type: 'FINISH_GAME' }
  | { type: 'REPLAY' }
  | { type: 'RESET_TO_MENU' };
