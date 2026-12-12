# SetCall — Call Sheet Builder

SetCall is a small, mobile-friendly call sheet builder for a single film shoot day. It lets a production user enter the shoot details, organise the scene schedule and record each cast member's call time, then presents the information as a readable call sheet.

## What is included

- Shoot date, location and general call time (production name is optional).
- Scene creation, editing and deletion: scene number, short description and scheduled time.
- Cast creation, editing and deletion: name, character and individual call time.
- Separate chronological ordering for scenes and cast.
- A clean call sheet preview designed to remain readable on phones.
- Automatic draft saving in the current browser using `localStorage`.
- GitHub Actions workflow for GitHub Pages deployment.

## Intentionally out of scope

The optional extras from the assessment are intentionally not included in this version: AI scene extraction, shareable links, print/PDF and automated tests. The focus is a dependable implementation of the required workflow.

## Technology

- React 19.3.1
- TypeScript 5.8.3
- Vite 8.4.2
- Lucide React 1.91.0
- Browser `localStorage`
- GitHub Pages + GitHub Actions

The project uses Node.js 22.12 or newer.

## Run on your computer

1. Install Node.js 22.12 or newer.
2. Open a terminal in this project folder.
3. Install the packages:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local address printed by Vite (usually `http://localhost:5173`).

Create and check the production build with:

```bash
npm run build
```

Preview that build locally with:

```bash
npm run preview
```

## Publish using GitHub Pages

The repository includes `.github/workflows/deploy.yml`. It installs the dependencies, type-checks and builds the app, then publishes the `dist` folder to GitHub Pages whenever you push to `main`.

1. Create a **public** GitHub repository. You can name it `setcall` or use another name.
2. Upload the **contents of this folder** to the repository root. The `.github` folder must be included.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Open the **Actions** tab and check that **Deploy SetCall to GitHub Pages** completes successfully.
6. The deployed address will appear in the workflow's `github-pages` environment. For a project repository, it is normally `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

The Vite configuration uses a relative base (`./`), so you do not need to edit a repository-specific path before deploying. Vite documents relative base paths for builds where the final public path is not known in advance.

## How saving works — important limitation

SetCall saves the current shoot object as JSON in the browser's `localStorage`. It restores that draft when the same browser opens the site again.

This is **browser-local persistence, not cloud storage**:

- Refreshing the page in the same browser keeps the draft.
- Closing and reopening that browser keeps the draft.
- Another phone or computer has a separate, empty browser storage area.
- Clearing the browser's site data removes the saved draft.

The public website can be opened by anyone, but this first version does not distribute one user's saved call sheet to other devices. That would require one of the optional sharing features or a backend, neither of which is part of this scope.

## How time ordering works

The browser time input returns a 24-hour string such as `07:30` or `13:00`. The utility functions convert each time to minutes after midnight and sort numerically. Scenes are sorted by their scheduled scene time; cast members are sorted separately by their individual arrival time. The source arrays are copied before sorting so React state is not mutated.

## Project structure

```text
setcall/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── docs/
│   ├── INTERVIEW-GUIDE.md
│   └── MANUAL-CHECKLIST.md
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   ├── types.ts
│   └── utils.ts
├── .gitignore
├── .nvmrc
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Before submitting the assessment

- Deploy the public repository and open the live URL in a private/incognito window.
- Test the site at desktop and phone widths.
- Enter scenes in a deliberately mixed order (for example 13:00, 07:30, 10:00) and confirm the preview is chronological.
- Refresh the page and confirm the same browser restores the draft.
- Read `docs/INTERVIEW-GUIDE.md` so you can explain the implementation.
- Be transparent about AI assistance. The code in this package was prepared with ChatGPT assistance. Do not claim a manual code fix unless you personally make and understand that change.

## Scope statement

This is a small, local-first prototype for the assessment brief. It does not provide user accounts, cross-device synchronisation, cloud backups, live collaboration or access controls.
