# Cat vs Mouse

Verstoptelefoon voor **één telefoon**. Eén speler verstopt de telefoon, de anderen zoeken op geluid. De verstopper verdient punten voor elke geluidssignaal dat afspeelt en voor hoe lang de telefoon verborgen blijft. Geen accounts, geen backend — de hele spelstatus leeft in het geheugen.

Gebouwd met **Expo** (React Native + TypeScript).

---

## Inhoudsopgave

- [Snel starten](#snel-starten)
- [Scripts](#scripts)
- [Hoe het spel werkt](#hoe-het-spel-werkt)
- [Spelstructuur](#spelstructuur)
- [Projectstructuur](#projectstructuur)
- [Technische architectuur](#technische-architectuur)
- [Bouwen en deployen met EAS](#bouwen-en-deployen-met-eas)
- [Tech stack](#tech-stack)
- [Licentie](#licentie)

---

## Snel starten

### Vereisten

| Tool | Versie |
| --- | --- |
| Node.js | 22 (zie `.github/workflows/`) |
| npm | wordt met Node meegeïnstalleerd |
| Expo Go / development build | voor draaien op een fysiek apparaat |
| Xcode / Android Studio | alleen nodig voor lokale native builds |

Er zijn **geen native mappen** (`ios/`, `android/`) in de repo. Native gedrag wordt geconfigureerd via `app.json` en config-plugins.

### Installeren en starten

```bash
npm install
npm start
```

Na `npm start` start Metro. Scan de QR-code met Expo Go / een development build, of druk op `i` / `a` / `w` voor iOS, Android of web.

### Platformen

```bash
npm run ios       # start Expo met iOS target
npm run android   # start Expo met Android target
npm run web       # start Expo met web target
```

> Na het toevoegen van native dependencies is een nieuwe development/production build nodig (Expo Go ondersteunt die native code dan niet).

---

## Scripts

| Script | Wat het doet |
| --- | --- |
| `npm start` | Start de Expo dev server (Metro) |
| `npm run ios` | Start met iOS target |
| `npm run android` | Start met Android target |
| `npm run web` | Start met web target |
| `npm run lint` | `expo lint` (ESLint 9 + `eslint-config-expo`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run verify` | `typecheck` + `lint` |

---

## Hoe het spel werkt

### Het idee

Een groep speelt met **één gedeelde telefoon**. Elke beurt verstopt één speler de telefoon. De andere spelers zoeken. De telefoon maakt op ingestelde momenten een geluid, zodat de zoekers hem kunnen vinden.

Het hoofdmenu biedt vier acties: **Start game**, **How to play** (uitleg-carousel), **Settings** en **Languages**.

### 1. Spelers

Voeg minimaal **2 spelers** toe. Per speler kun je een naam en kleur kiezen (met avatar). Namen zijn kort gehouden (max. 10 tekens).

### 2. Spelinstellingen

Voor het spel start je kies je:

| Instelling | Opties | Default |
| --- | --- | --- |
| Zoektijd | 1–10 minuten | **1 minuut** |
| Geluidsschema | Zelf plaatsen (`SELF`) of elke 15 / 30 / 45 / 60 s | **SELF** |

### 3. Telefoon verstoppen

De huidige verstopper krijgt de telefoon. Op het verstop-scherm wordt het geluidsschema ingesteld:

- **SELF**: tik op de tijdlijn om geluidmomenten te plaatsen (stappen van 15 seconden). Momenten kun je weer verwijderen.
- **Automatisch**: momenten worden vooraf verdeeld op basis van het gekozen interval.

Het scherm toont het aantal geplande geluiden en de potentiële punten. Met **Lock & start search** begint de zoekfase.

### 4. Zoeken

Tijdens het zoeken loopt de timer af. Op elk gepland moment speelt de telefoon een geluid en wordt dat geteld. Het scherm toont de resterende tijd en het aantal afgespeelde geluiden.

De zoekers kiezen wie de telefoon heeft gevonden en tikken op **I found it!**. Als de tijd op is, eindigt de ronde als "time's up".

Tijdens de zoekfase gebruikt de app een lock-screen/now-playing sessie zodat de ronde via de afspeelbediening gestopt kan worden wanneer de telefoon gevonden is.

### 5. Ronde-samenvatting

Na elke ronde zie je:

- of de telefoon gevonden is of de tijd om was;
- aantal afgespeelde geluiden en verstopduur;
- puntopbouw van de ronde;
- leaderboard.

Daarna gaat de beurt naar de volgende verstopper, of naar de eindstand als iedereen geweest is.

### 6. Scoren

Punten voor de verstopper in een ronde:

- **+1 punt** per afgespeeld geluid (`POINTS_PER_SOUND`)
- **+1 punt** per volle 15 seconden verborgen (`POINTS_PER_15S_HIDDEN`)
- **+5 punten** bonus als de telefoon niet gevonden is vóór de tijd om is (`NOT_FOUND_BONUS`)

De winnaar is de speler met de hoogste totaalscore.

---

## Spelstructuur

```
MENU
 ├─ HOW_TO_PLAY        uitleg-carousel (stap voor stap)
 └─ SETUP_PLAYERS      spelers toevoegen
      ↓
    SETUP_RULES        zoektijd + geluidsschema
      ↓
    PLAYER_HIDE_SETUP  verstopper verstopt telefoon, plant/controleert geluiden
      ↓
    SEARCHING          timer loopt, geluiden spelen, zoeker meldt "found"
      ↓
    ROUND_SUMMARY      punten + leaderboard
      ├─ volgende beurt → PLAYER_HIDE_SETUP
      └─ laatste beurt  → GAME_OVER (winnaar)
```

---

## Projectstructuur

```
src/
├── game/                   # pure spel-logica
│   ├── types.ts            # Phase, GameState, actions, regels
│   └── gameReducer.ts      # reducer: fases, rotatie, planning, scoring
├── screens/                # één scherm per fase
│   ├── MenuScreen.tsx
│   ├── HowToPlayScreen.tsx
│   ├── PlayersScreen.tsx
│   ├── RulesScreen.tsx
│   ├── HideSetupScreen.tsx
│   ├── SearchScreen.tsx
│   ├── SummaryScreen.tsx
│   └── WinnerScreen.tsx
├── components/             # UI-bouwblokken (Button3D, CatAvatar, BottomFade)
├── services/
│   └── soundEngine.ts      # expo-audio playback + lock-screen controls
└── theme.ts                # kleuren, spacing, radius, typography

assets/
├── sounds/                 # beep/chirp/alarm
└── images/                 # UI-afbeeldingen

App.tsx                     # fonts + SafeAreaProvider + fase → scherm
index.ts                    # Expo entry
```

---

## Technische architectuur

### Reducer als bron van waarheid

Alle spelstatus zit in één `useReducer` (`src/game/gameReducer.ts`). Er is geen persistence en geen externe state library. Een actief spel overleeft het afsluiten van de app dus niet.

Belangrijke acties:

```text
START_GAME / SHOW_HOW_TO_PLAY / BACK
PROCEED_TO_RULES / PROCEED_TO_HIDE_SETUP
ADD_PLAYER / REMOVE_PLAYER / RENAME_PLAYER
UPDATE_RULES
ADD_SCHEDULED_MOMENT / REMOVE_SCHEDULED_MOMENT / LOCK_SCHEDULED_MOMENTS
RECORD_SOUND / FINISH_ROUND
NEXT_TURN / FINISH_GAME
REPLAY / RESET_TO_MENU
```

### Fase-gedreven UI

`App.tsx` rendert het scherm op basis van `state.phase`. Schermen dispatchen acties; de reducer bepaalt de volgende fase. Dit houdt navigatie en spelstatus synchroon zonder router.

### Geluid en haptics

`src/services/soundEngine.ts` beheert audio via `expo-audio`:

- ontgrendelt de audiosessie (`playsInSilentMode`, background playback);
- speelt `beep`, `chirp`, `alarm` of een random variant;
- start een stille lock-screen sessie tijdens het zoeken en behandelt pauze/stop als "gevonden".

Haptische feedback wordt lokaal in schermen gebruikt (bijv. How to play) via `expo-haptics`.

### Scoring

De scoreberekening staat centraal in `calculateRoundPoints` (`src/game/gameReducer.ts`):

```ts
sounds      = soundsPlayed * 1
hiddenTime  = floor(durationSec / 15) * 1
notFound    = outcome === 'timeUp' ? 5 : 0
```

---

## Bouwen en deployen met EAS

EAS-config staat in `eas.json` (project: `@inju/cat-vs-mouse`).

```bash
npx eas-cli@latest build --profile development --platform ios
npx eas-cli@latest build --profile preview --platform ios
npx eas-cli@latest build --profile production --platform ios --auto-submit
```

Profielen:

| Profiel | Doel |
| --- | --- |
| `preview` | interne distributie |
| `production` | store build, `autoIncrement`, auto-submit configuratie |

GitHub Actions:

- `.github/workflows/ci.yml` — lint + typecheck (+ test indien aanwezig) op pull requests.
- `.github/workflows/eas-update.yml` — handmatige OTA update naar kanaal `production`.
- `.github/workflows/release.yml` — verify, optioneel credentials injecteren, build + submit via EAS.

Voor iOS non-interactive builds moeten distributiecredentials in EAS aanwezig zijn. Voor auto-submit is een App Store Connect API key nodig; `ascAppId` in `eas.json` moet de numerieke App Store Connect app ID zijn.

---

## Tech stack

| Package | Rol |
| --- | --- |
| `expo` ~58 | SDK/runtime |
| `react` 19 / `react-native` 0.88 | UI/runtime |
| `typescript` | typechecking (`strict`) |
| `expo-audio` | geluid + lock-screen playback controls |
| `expo-haptics` | haptische feedback |
| `expo-font` + Fredoka/Nunito | typografie |
| `react-native-safe-area-context` | safe areas |
| `react-native-svg` + `lucide-react-native` | iconen |
| `eslint` + `eslint-config-expo` | linting |

---

## Licentie

Zie [LICENSE](./LICENSE).
