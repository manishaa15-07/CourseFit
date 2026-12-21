# CourseFit

> **Find courses that fit your marks, budget and goals.**

CourseFit is a lightweight React Native + Expo mobile application built with TypeScript, Expo Router, Zustand, React Hook Form, and Zod. A student enters a short academic profile, explores fictional courses ranked by an explainable 100-point match score, inspects a criterion-by-criterion breakdown and improvement tips, and submits a local demo counselling request.

---

## What the app does

1. **Home (Profile)** — Collects study level (`Undergraduate` / `Postgraduate`), preferred subject, academic score (%), IELTS score (`0–9` in `0.5` steps), maximum yearly tuition in INR lakh (`1–100`), and preferred country, with a one-tap **Try a sample profile** shortcut (`Postgraduate, Computer Science, 78, 7.0, 25, Any`).
2. **Explore (Matches)** — Summarizes the active profile (with an **Edit** action back to Home), ranks matching courses by score (ties broken by lower tuition), and supports case-insensitive search plus **Country**, **Subject**, and **Within budget** filters with a **Clear all** action and empty state.
3. **Details** — Displays the course title, university, country, circular **ScoreRing** with match label, three segmented tabs (**Match**, **Overview**, **Fees and entry**), a plain-language **To improve your fit** box for unmet or close criteria, and a sticky **Request counselling** button.
4. **Request** — Displays a read-only summary of the selected course with a **Change** action back to Explore, a validated counselling form (Full name, Email, Mode, Preferred time, optional 200-char Message with counter, and demo confirmation checkbox), and an in-screen **"Request sent"** confirmation state with a mock reference (e.g. `CF-4821`).

---

## Screenshots

> **Note:** No iOS Simulator, Android Emulator, or remote Chrome DevTools session was connected in the build environment, so device screenshots are not pre-captured. Once you run the app on Expo Go or a simulator, capture the screens below and save them under `docs/screenshots/`:

| Screen | Expected Visual | Suggested Path |
| --- | --- | --- |
| **Home** | Indigo hero (`Profile -> Match -> Counsel`) + validated profile form + `Try a sample profile` | `docs/screenshots/home.png` |
| **Explore** | Profile summary header with `Edit`, search input, filter chips, and ranked `CourseCard` list | `docs/screenshots/explore.png` |
| **Details** | Large `ScoreRing`, `Match` / `Overview` / `Fees and entry` tabs, `To improve your fit` box | `docs/screenshots/details.png` |
| **Request & Confirmation** | Validated counselling form and in-screen `Request sent` confirmation (`CF-xxxx`) | `docs/screenshots/request.png` |

---

## Requirements

- **Node.js** `>= 22.13.0` (verified with `v22.19.0`)
- **npm** `>= 10`
- **Expo Go** app on iOS or Android (to test on a physical phone), or Xcode Simulator / Android Studio Emulator

---

## Setup and run commands

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo development server
npx expo start

# Platform shortcuts
npm run android
npm run ios
npm run web

# 3. Run unit tests (matching & filtering logic)
npm test -- --watchman=false

# 4. Run TypeScript strict typecheck
npm run typecheck
```

---

## How to test on a phone

### Option A: Expo Go (fastest)

1. Install **Expo Go** on your Android or iOS device from the Play Store / App Store.
2. Ensure your phone and development machine are on the same Wi-Fi network.
3. Run `npx expo start` in the project root.
4. Scan the QR code shown in the terminal with the **Expo Go** app (Android) or the system Camera app (iOS).

### Option B: Private Android APK via EAS Build (optional)

An EAS account was not logged in during development, so no APK was generated here. To build a private installable Android APK using Expo Application Services:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Share the resulting APK download link privately; do not publish to any app store.

---

## Scoring rules

- **Hard filter:** Only courses matching the selected **Study level** (`Undergraduate` or `Postgraduate`) are included.
- **Total score (100 points):**

| Criterion | Max Points | Full Points | Partial Points | Otherwise |
| --- | --- | --- | --- | --- |
| **Subject** | 35 | Same subject, or profile says `Any` | None | 0 |
| **Academic score** | 25 | At or above course minimum % | `12` if up to 5 points below minimum | 0 |
| **Budget** | 20 | Tuition `<=` max yearly tuition | `10` if up to 15% over budget | 0 |
| **IELTS** | 10 | At or above course minimum IELTS | `5` if `0.5` below minimum | 0 |
| **Country** | 10 | Same country, or profile says `Any` | None | 0 |

- **Match labels:**
  - **Strong fit**: `80` and above
  - **Possible fit**: `60` to `79`
  - **Stretch**: below `60`
- **Sorting:** Highest score first; ties broken by lower yearly tuition.
- **Disclaimer:** Match scores are a guide only, not an admission prediction.

---

## Project structure

```text
app/
  _layout.tsx         Stack navigation (4 screens, light theme)
  index.tsx           Home (profile builder)
  explore.tsx         Explore (ranked matches, search, filters)
  course/[id].tsx     Details (score breakdown, overview, fees, improvement box)
  request/[id].tsx    Request (mock counselling form + confirmation state)
src/
  components/         Button, Chip, CourseCard, EmptyState, Field, ScoreRing, SegmentedTabs
  data/courses.ts     12 fictional sample courses (c01–c12)
  logic/match.ts      Pure getMatch(profile, course) scoring engine
  logic/filter.ts     Pure search, filter, and ranking helpers
  schemas/            Zod validation schemas for profile and request forms
  store/useAppStore.ts In-memory Zustand store
  theme/tokens.ts     Single StyleSheet design tokens file
__tests__/
  match.test.ts       Jest tests for getMatch and label thresholds
  filter.test.ts      Jest tests for hard filter, ranking, tie-breakers, and search/filters
```

---

## Limitations

- **Fictional sample data only:** Includes 12 static fictional courses (`c01`–`c12`) with no live university catalog or admissions API.
- **In-memory state only:** Profile and filter selections live in Zustand in memory and reset when the app reloads.
- **No backend or persistence:** No authentication, payments, analytics, or network calls. Form inputs are held locally in memory only and discarded after displaying the `Request sent` confirmation with a mock reference.
- **No ESLint binary bundled by default:** `tsc --noEmit` and Jest run out of the box; running `npx expo lint` prompts to install ESLint if not already present.
