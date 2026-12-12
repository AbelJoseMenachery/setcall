# SetCall — Technical Interview Guide

This guide describes the implementation in the current source code. Use it to understand and explain the project in your own words; do not memorise the wording without understanding it.

## 1. A 60–90 second product introduction

> I built SetCall, a small call sheet builder for a film shoot day. The user enters the shoot date, location and general call time, then adds scheduled scenes and cast members with their individual call times. The app organises scenes and cast independently in chronological order and shows the result in a mobile-friendly call sheet preview. I kept the architecture local-first: React manages the interface and state, TypeScript defines the data structures, and localStorage saves the draft in the current browser. I used Vite for the build and GitHub Pages for hosting. I prioritised the required workflow and left the optional AI, sharing, printing and test features out of scope.

## 2. The four user steps

1. **Shoot details:** enter the optional production name plus required date, location and general call time.
2. **Scenes:** add a scene number, description and scheduled time. Existing scenes can be edited or deleted.
3. **Cast:** add a person's name, character and individual call time. Existing cast entries can be edited or deleted.
4. **Call sheet:** view shoot details, scenes and cast in a single clean layout. The phone layout changes the schedule rows into readable stacked cells instead of squeezing a desktop table.

## 3. Project architecture

- `src/main.tsx` is the entry point. It finds the `root` element in `index.html` and mounts the React application.
- `src/App.tsx` owns the shoot state, form drafts, navigation, CRUD handlers and the call sheet preview.
- `src/types.ts` defines the data model shared across the app.
- `src/utils.ts` contains local storage, data normalisation, ID creation, time sorting and date/time formatting.
- `src/styles.css` contains the visual design and responsive layout.
- `vite.config.ts` configures Vite with a relative public base so the repository name does not need to be hard-coded.
- `.github/workflows/deploy.yml` builds and deploys the static output to GitHub Pages after a push to `main`.

## 4. Data model and TypeScript types

The data model is deliberately small:

```ts
interface Shoot {
  productionName: string;
  date: string;
  location: string;
  generalCallTime: string;
  scenes: Scene[];
  cast: CastMember[];
}

interface Scene {
  id: string;
  sceneNumber: string;
  description: string;
  time: string;
}

interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string;
}
```

`Shoot` is the parent object. `Scene[]` is an array of scenes and `CastMember[]` is an array of cast members.

The scene number is a string, not a number, because productions can use identifiers such as `02A` or `12B`. The time values are strings in the browser's 24-hour `HH:mm` format. They are converted to numeric minutes only when sorting.

Each row has an `id`. A name or scene number is not guaranteed to be unique, so an ID lets the app target the correct row for editing and deletion.

The app also defines `ActiveTab` as a union type:

```ts
type ActiveTab = 'details' | 'scenes' | 'cast' | 'preview';
```

That restricts navigation state to the four valid tab names. `SceneDraft` and `CastDraft` use TypeScript's `Omit` utility type to exclude `id`, because the app generates an ID after the user submits a new entry.

## 5. React concepts used

### State — `useState`

The main state is initialised with:

```tsx
const [shoot, setShoot] = useState<Shoot>(() => loadShoot());
```

`shoot` is the current data. `setShoot` updates it. The lazy initializer calls `loadShoot` when the component is initialised, so a saved draft can be restored when the page opens.

The forms have separate draft state. For example, `sceneDraft` contains the values currently being typed. It is separate from `shoot.scenes`, which contains only submitted scene entries.

### A typed generic update function

The `updateShoot` helper uses a generic key constrained to the keys of `Shoot`:

```tsx
function updateShoot<K extends keyof Shoot>(key: K, value: Shoot[K]) {
  setShoot((current) => ({ ...current, [key]: value }));
}
```

`keyof Shoot` restricts the first argument to real shoot properties. `Shoot[K]` then makes the value match the chosen property's type. This lets the same helper update the date, location or production name without losing type safety.

### Effects — `useEffect`

```tsx
useEffect(() => {
  try {
    saveShoot(shoot);
    setSaveStatus('saved');
  } catch {
    setSaveStatus('unavailable');
  }
}, [shoot]);
```

The dependency array `[shoot]` means the effect runs when the shoot state changes. The effect synchronises that state with browser storage. Errors are caught so a storage restriction does not crash the user interface.

### Derived lists

The sorted scene and cast arrays are calculated directly during rendering. These lists are small, so adding memoisation would add complexity without a meaningful performance benefit. The sorting functions return new arrays and never mutate the source state.

### Props and reusable components

Components such as `TabButton`, `Field`, `SectionHeading`, `EmptyState`, `RowActions` and `Fact` receive props from their parent. This keeps repeated interface patterns consistent.

### Controlled inputs

The form fields receive their `value` from React state and update it with `onChange`. That makes React the source of truth for each field rather than allowing the DOM input and application state to drift apart.

### Immutable state updates

The app creates new objects and arrays when data changes. For example, adding a scene uses the functional form of the state setter and spreads the previous shoot object and scenes array. It does not push directly into the existing state array.

## 6. How a scene is added

1. Typing in the input updates `sceneDraft` through `onChange`.
2. Submitting the form calls `submitScene`.
3. `preventDefault()` stops the browser's normal page reload.
4. The handler trims the text fields and checks that all required values are present.
5. `createId()` creates an identifier for the new row.
6. `setShoot()` creates a new shoot object with the scene added to a new array.
7. React re-renders the scene list and call sheet preview from the updated state.
8. The `useEffect` saves the updated shoot to localStorage.

## 7. Editing and deleting

Editing copies the selected row into the draft form and stores its ID in `editingSceneId` or `editingCastId`. When the user submits, `map()` creates a new array: the row with the matching ID is replaced, and all other rows are retained.

Deleting asks for confirmation, then uses `filter()` to create a new array containing every row except the selected ID. The same pattern is used for scenes and cast members.

This is CRUD behaviour: Create, Read, Update and Delete.

## 8. How chronological sorting works

The browser gives a time such as `07:30` or `13:00`. Comparing those strings is not the approach used here. `timeToMinutes()` converts the value to minutes after midnight:

- `06:00` → `360`
- `07:30` → `450`
- `10:00` → `600`
- `13:00` → `780`

`sortScenes()` orders scenes by `time`; `sortCast()` orders cast by `callTime`. They are separate because an actor's arrival time is not the same thing as the time a scene is scheduled to film.

Both functions sort a copied array, not the array stored in React state. If two entries have the same time, their original order is retained. Invalid times are sent to the end of the list; normal form inputs and saved-data normalisation expect valid `HH:mm` values.

## 9. Browser persistence

`localStorage` stores strings, so `saveShoot()` serialises the shoot object with `JSON.stringify()`. On startup, `loadShoot()` reads the string with `getItem()` and parses it with `JSON.parse()`.

The loader also checks the parsed structure and normalises scene and cast entries. Invalid rows are discarded rather than breaking the entire app. `try/catch` handles cases where storage is disabled, inaccessible or contains invalid JSON.

**Important trade-off:** localStorage is scoped to the browser origin and device profile. It is not cloud storage. A crew member opening the public website on another phone will not automatically see the draft stored on the production user's laptop. Cross-device sharing would need a server/database or a separate share feature, both intentionally left out of this version.

## 10. How the call sheet preview updates

The preview receives the same `shoot` object and the separately sorted scene and cast arrays that the editor uses. It does not maintain a second copy of the information.

The `map()` method creates one display row per scene and cast member. The formatted date and time functions convert the stored values into human-readable labels. Because the preview reads React state, a change in the editor is reflected after React re-renders.

On narrower screens, CSS media queries hide the desktop table headings and render each schedule row as a stacked two-column card with visible field labels. This keeps times and descriptions readable on a phone.

## 11. Deployment

Vite transforms the TypeScript/React source and produces static files in `dist/`. GitHub Actions runs `npm install`, then `npm run build`, and uploads `dist/` as the GitHub Pages artifact. GitHub Pages serves those static files publicly.

The Vite `base: './'` setting makes generated asset URLs relative, which avoids hard-coding the repository name. GitHub Pages still needs to be configured to use **GitHub Actions** as its publishing source.

## 12. Trade-offs and future improvements

This version intentionally does not implement the assessment's optional extras: AI scene extraction, shareable links, print/PDF or automated tests. It also does not include accounts, central storage, permissions or collaboration.

If the product were extended after the core assessment, sensible next steps would be shareable read-only call sheets and central persistence. A team-focused version would need user permissions, cloud backups, edit history and collaboration rules. Those additions are not part of the current build.

## 13. Interview questions to practise

**Why React?**  The interface has multiple interactive sections that depend on the same shoot data. React state and reusable components make those updates predictable.

**Why TypeScript?**  It defines the data model and catches many mistakes during development, especially when updating structured records.

**Why localStorage instead of a database?**  The brief permits browser storage and asks for a small working product. localStorage avoids backend and authentication complexity, with the known limitation that data is not shared between devices.

**Why separate scene and cast sorting?**  Scene start times and individual cast arrival times describe different events and must not be treated as one schedule.

**Why copy arrays before sorting?**  JavaScript's `sort()` mutates its array. Copying first prevents modifying an array held in React state.

**What if localStorage is unavailable?**  The app catches the failure and shows a storage warning. The current session remains usable, but the draft cannot be guaranteed to persist.

**How would you support multiple crew members?**  Add a backend and database, then introduce access controls and a read-only sharing mechanism. Browser storage alone cannot synchronise devices.

**What did you leave out?**  I focused on the required shoot details, scene and cast management, chronological ordering and mobile preview. The optional extras were deliberately deferred to keep the first version reliable and explainable.

## 14. Five-minute demo sequence

1. Enter a production name, shoot date, location and general call time.
2. Add scenes in this order: `13:00`, `07:30`, `10:00`.
3. Show that the scene list and preview display `07:30`, `10:00`, `13:00`.
4. Add two or three cast members with different call times.
5. Show the cast list sorted independently from the scene schedule.
6. Edit one scene and delete one cast row (confirm the browser prompt).
7. Open the call sheet preview.
8. Refresh the page in the same browser and show that the draft is restored.
9. Open the phone-width layout using browser responsive mode.

## 15. One small live coding change to practise

Add a production notes field:

1. Add `notes: string` to the `Shoot` interface in `src/types.ts`.
2. Add `notes: ''` to `createEmptyShoot()` in `src/utils.ts`.
3. Restore `notes` safely in `loadShoot()`.
4. Add a controlled textarea to the shoot details form.
5. Add a notes section to `CallSheetPreview`.

This is a useful exercise because it touches the data model, persistence, form state and output preview in one small change.

## AI-use disclosure

Be accurate about the tools actually used. ChatGPT assisted with planning, architecture, implementation, code review and preparation of this guide. Do not claim that you used another coding agent unless you actually did. The assessment also asks for one thing you fixed by hand; only describe a manual fix you personally make and understand. Do not invent one.
