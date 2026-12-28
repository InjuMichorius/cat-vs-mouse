import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { AudioPlayer, AudioStatus } from 'expo-audio';
import type { SoundType } from '../game/types';

type SoundName = Exclude<SoundType, 'random'>;

const SOUND_NAMES: SoundName[] = ['beep', 'chirp', 'alarm'];

const SOUND_SOURCES: Partial<Record<SoundName, number>> = {
  beep: require('../../assets/sounds/beep.wav'),
  chirp: require('../../assets/sounds/chirp.wav'),
  alarm: require('../../assets/sounds/alarm.wav'),
};

const players: Partial<Record<SoundName, AudioPlayer | null>> = {};
let unlockAttempted = false;
let sessionPlayer: AudioPlayer | null = null;
let sessionSubscription: { remove: () => void } | null = null;

let soundEnabled = true;
let hapticsEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function getSoundEnabled(): boolean {
  return soundEnabled;
}

export function getHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export async function unlockAudio(): Promise<void> {
  if (unlockAttempted) {
    return;
  }
  unlockAttempted = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
      shouldPlayInBackground: true,
    });
  } catch {
    unlockAttempted = false;
  }
}

function resolveSound(type: SoundType): SoundName {
  if (type === 'random') {
    return SOUND_NAMES[Math.floor(Math.random() * SOUND_NAMES.length)] ?? 'beep';
  }
  return type;
}

function getPlayer(name: SoundName): AudioPlayer | null {
  if (Object.prototype.hasOwnProperty.call(players, name)) {
    return players[name] ?? null;
  }
  const source = SOUND_SOURCES[name];
  if (source === undefined) {
    players[name] = null;
    return null;
  }
  try {
    const player = createAudioPlayer(source, { keepAudioSessionActive: true });
    player.volume = 1;
    players[name] = player;
    return player;
  } catch {
    players[name] = null;
    return null;
  }
}

export function startSearchLockScreen(onStop: () => void): void {
  stopSearchLockScreen();
  try {
    const player = createAudioPlayer(SOUND_SOURCES.beep ?? null, {
      keepAudioSessionActive: true,
    });
    player.volume = 0;
    player.loop = true;
    player.play();
    sessionPlayer = player;
    player.setActiveForLockScreen(
      true,
      { title: 'CAT AND MOUSE GAME', artist: 'TAP PAUSE WHEN PHONE IS FOUND' },
      {
        showSeekForward: false,
        showSeekBackward: false,
        showNextTrack: false,
        showPreviousTrack: false,
      },
    );
    sessionSubscription = player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (!status.playing && status.currentTime > 0 && status.isLoaded && !status.didJustFinish) {
        onStop();
      }
    });
  } catch {
    stopSearchLockScreen();
  }
}

export function stopSearchLockScreen(): void {
  try {
    sessionSubscription?.remove();
  } catch {}
  sessionSubscription = null;
  try {
    sessionPlayer?.clearLockScreenControls();
    sessionPlayer?.pause();
    sessionPlayer?.remove();
  } catch {}
  sessionPlayer = null;
}

export async function playSound(type: SoundType): Promise<void> {
  if (!soundEnabled) {
    return;
  }
  const name = resolveSound(type);
  const player = getPlayer(name);
  if (!player) {
    return;
  }
  try {
    await player.seekTo(0);
    player.play();
  } catch {
    try {
      player.play();
    } catch {
      return;
    }
  }
}
