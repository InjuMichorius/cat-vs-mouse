import type {
  GameAction,
  GameState,
  Player,
  RoundPoints,
  RoundResult,
  Rules,
  Settings,
} from './types';

export const MIN_PLAYERS = 2;
export const MOMENT_STEP_SEC = 15;
export const POINTS_PER_SOUND = 1;
export const POINTS_PER_15S_HIDDEN = 1;
export const NOT_FOUND_BONUS = 5;

export const DEFAULT_RULES: Rules = {
  searchTimeSec: 60,
  soundType: 'beep',
  scheduleMode: 'manual',
};

export const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  hapticsEnabled: true,
  language: 'en',
};

export function calculateRoundPoints(
  soundsPlayed: number,
  durationSec: number,
  outcome: RoundResult['outcome'],
): RoundPoints {
  const sounds = soundsPlayed * POINTS_PER_SOUND;
  const hiddenTime = Math.floor(durationSec / MOMENT_STEP_SEC) * POINTS_PER_15S_HIDDEN;
  const notFound = outcome === 'timeUp' ? NOT_FOUND_BONUS : 0;
  return { sounds, hiddenTime, notFound, total: sounds + hiddenTime + notFound };
}

export function buildScheduledMoments(
  mode: Rules['scheduleMode'],
  searchTimeSec: number,
): number[] {
  if (mode === 'manual') {
    return [];
  }
  const moments: number[] = [];
  for (let t = mode; t <= searchTimeSec; t += mode) {
    moments.push(t);
  }
  return moments;
}

export const initialState: GameState = {
  phase: 'MENU',
  players: [],
  currentHiderIndex: 0,
  currentSeekerIndex: 0,
  scheduledMomentsSec: [],
  soundsPlayedThisRound: 0,
  roundResults: [],
  rules: DEFAULT_RULES,
  settings: DEFAULT_SETTINGS,
};

export function createInitialState(settings: Settings = DEFAULT_SETTINGS): GameState {
  return {
    ...initialState,
    players: [],
    scheduledMomentsSec: [],
    roundResults: [],
    rules: { ...DEFAULT_RULES },
    settings: { ...settings },
  };
}

function createPlayerId(players: Player[]): string {
  const highest = players.reduce((max, player) => {
    const match = /^p(\d+)$/.exec(player.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `p${highest + 1}`;
}

function beginTurn(state: GameState, hiderIndex: number, seekerIndex: number): GameState {
  const keepManual = state.rules.scheduleMode === 'manual' && state.scheduledMomentsSec.length > 0;
  return {
    ...state,
    rules: { ...state.rules, soundType: 'beep' },
    phase: 'PLAYER_HIDE_SETUP',
    currentHiderIndex: hiderIndex,
    currentSeekerIndex: seekerIndex,
    scheduledMomentsSec: keepManual
      ? state.scheduledMomentsSec
      : buildScheduledMoments(state.rules.scheduleMode, state.rules.searchTimeSec),
    soundsPlayedThisRound: 0,
  };
}

function startFreshRound(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((player) => ({ ...player, score: 0 })),
    currentHiderIndex: 0,
    currentSeekerIndex: state.players.length > 1 ? 1 : 0,
    scheduledMomentsSec: buildScheduledMoments(state.rules.scheduleMode, state.rules.searchTimeSec),
    soundsPlayedThisRound: 0,
    roundResults: [],
    phase: 'PLAYER_HIDE_SETUP',
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      if (state.phase === 'MENU') {
        return { ...createInitialState(state.settings), phase: 'SETUP_PLAYERS' };
      }
      if (state.phase === 'SETUP_PLAYERS') {
        return state.players.length >= MIN_PLAYERS
          ? { ...state, phase: 'SETUP_RULES' }
          : state;
      }
      if (state.phase === 'SETUP_RULES') {
        return beginTurn(state, 0, state.players.length > 1 ? 1 : 0);
      }
      return state;

    case 'SHOW_HOW_TO_PLAY':
      if (state.phase === 'MENU') {
        return { ...state, phase: 'HOW_TO_PLAY' };
      }
      return state;

    case 'SHOW_SETTINGS':
      if (state.phase === 'MENU') {
        return { ...state, phase: 'SETTINGS' };
      }
      return state;

    case 'SHOW_LANGUAGE':
      if (state.phase === 'MENU') {
        return { ...state, phase: 'LANGUAGE' };
      }
      return state;

    case 'BACK':
      if (state.phase === 'SETUP_PLAYERS' || state.phase === 'HOW_TO_PLAY' || state.phase === 'SETTINGS' || state.phase === 'LANGUAGE') {
        return createInitialState(state.settings);
      }
      if (state.phase === 'SETUP_RULES') {
        return { ...state, phase: 'SETUP_PLAYERS' };
      }
      return state;

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case 'PROCEED_TO_RULES':
      if (state.phase !== 'SETUP_PLAYERS' || state.players.length < MIN_PLAYERS) {
        return state;
      }
      return { ...state, phase: 'SETUP_RULES' };

    case 'PROCEED_TO_HIDE_SETUP':
      if (state.phase !== 'SETUP_RULES') {
        return state;
      }
      return beginTurn(state, 0, state.players.length > 1 ? 1 : 0);

    case 'ADD_PLAYER': {
      if (state.phase !== 'SETUP_PLAYERS') {
        return state;
      }
      const name = action.name.trim();
      if (!name) {
        return state;
      }
      return {
        ...state,
        players: [
          ...state.players,
          { id: createPlayerId(state.players), name, score: 0 },
        ],
      };
    }

    case 'REMOVE_PLAYER':
      if (state.phase !== 'SETUP_PLAYERS') {
        return state;
      }
      return {
        ...state,
        players: state.players.filter((player) => player.id !== action.id),
      };

    case 'RENAME_PLAYER': {
      if (state.phase !== 'SETUP_PLAYERS') {
        return state;
      }
      const name = action.name.trim();
      if (!name) {
        return state;
      }
      return {
        ...state,
        players: state.players.map((player) =>
          player.id === action.id ? { ...player, name } : player,
        ),
      };
    }

    case 'UPDATE_RULES':
      if (!['MENU', 'SETUP_RULES', 'GAME_OVER'].includes(state.phase)) {
        return state;
      }
      return { ...state, rules: { ...state.rules, ...action.rules } };

    case 'ADD_SCHEDULED_MOMENT': {
      if (!['PLAYER_HIDE_SETUP', 'SETUP_RULES'].includes(state.phase) || state.rules.scheduleMode !== 'manual') {
        return state;
      }
      const moment = Math.round(action.momentSec / MOMENT_STEP_SEC) * MOMENT_STEP_SEC;
      if (!Number.isFinite(moment) || moment < MOMENT_STEP_SEC || moment > state.rules.searchTimeSec || state.scheduledMomentsSec.includes(moment)) {
        return state;
      }
      return {
        ...state,
        scheduledMomentsSec: [...state.scheduledMomentsSec, moment].sort((a, b) => a - b),
      };
    }

    case 'REMOVE_SCHEDULED_MOMENT':
      if (!['PLAYER_HIDE_SETUP', 'SETUP_RULES'].includes(state.phase) || state.rules.scheduleMode !== 'manual') {
        return state;
      }
      return {
        ...state,
        scheduledMomentsSec: state.scheduledMomentsSec.filter(
          (moment) => moment !== action.momentSec,
        ),
      };

    case 'LOCK_SCHEDULED_MOMENTS':
      if (state.phase !== 'PLAYER_HIDE_SETUP') {
        return state;
      }
      return { ...state, phase: 'SEARCHING' };

    case 'RECORD_SOUND':
      if (state.phase !== 'SEARCHING') {
        return state;
      }
      return { ...state, soundsPlayedThisRound: state.soundsPlayedThisRound + 1 };

    case 'FINISH_ROUND': {
      if (state.phase !== 'SEARCHING') {
        return state;
      }
      const hider = state.players[state.currentHiderIndex];
      const seeker = action.finderId
        ? state.players.find((player) => player.id === action.finderId)
        : state.players[state.currentSeekerIndex];
      if (!hider || !seeker) {
        return state;
      }
      const durationSec = action.durationSec ?? state.rules.searchTimeSec;
      const points = calculateRoundPoints(state.soundsPlayedThisRound, durationSec, action.outcome);
      const result: RoundResult = {
        round: state.roundResults.length + 1,
        hiderId: hider.id,
        seekerId: seeker.id,
        soundsPlayed: state.soundsPlayedThisRound,
        outcome: action.outcome,
        durationSec,
        points,
      };
      return {
        ...state,
        players: state.players.map((player) =>
          player.id === hider.id
            ? { ...player, score: player.score + points.total }
            : player,
        ),
        roundResults: [...state.roundResults, result],
        phase: 'ROUND_SUMMARY',
      };
    }

    case 'NEXT_TURN': {
      if (state.phase !== 'ROUND_SUMMARY' || state.players.length < MIN_PLAYERS) {
        return state;
      }
      const count = state.players.length;
      return beginTurn(
        state,
        (state.currentHiderIndex + 1) % count,
        (state.currentSeekerIndex + 1) % count,
      );
    }

    case 'FINISH_GAME':
      if (state.phase !== 'ROUND_SUMMARY' || state.roundResults.length < state.players.length) {
        return state;
      }
      return { ...state, phase: 'GAME_OVER' };

    case 'REPLAY':
      if (state.phase !== 'GAME_OVER' || state.players.length < MIN_PLAYERS) {
        return state;
      }
      return startFreshRound(state);

    case 'RESET_TO_MENU':
      return createInitialState(state.settings);

    default:
      return state;
  }
}

export function getWinner(state: GameState): Player | null {
  if (state.players.length === 0) {
    return null;
  }
  return state.players.reduce((best, player) =>
    player.score > best.score ? player : best,
  );
}

export function getCurrentHider(state: GameState): Player | null {
  return state.players[state.currentHiderIndex] ?? null;
}

export function getCurrentSeeker(state: GameState): Player | null {
  return state.players[state.currentSeekerIndex] ?? null;
}
