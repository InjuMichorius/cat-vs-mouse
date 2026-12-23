# WhereThatWhistle — Project Rules
- Stack: Expo (React Native, TypeScript), StyleSheet, `lucide-react-native`, `expo-haptics`, `expo-audio`.
- No backend, no external state libraries (use React `useReducer`).
- Keep changes minimal and only edit the files explicitly requested.

## Folder Structure
- `src/game/types.ts` — All types & screen state names
- `src/game/gameReducer.ts` — State machine & scoring logic
- `src/services/soundEngine.ts` — Audio (`expo-audio`) + Haptics (`expo-haptics`)
- `src/screens/*` — One screen component per phase

## Happy Flow
MENU -> SETUP_PLAYERS -> SETUP_RULES -> PLAYER_HIDE_SETUP -> SEARCHING -> ROUND_SUMMARY -> (repeat next player) -> GAME_OVER
Winner: player with the MOST sounds played before their phone is found.