# TextUtils

A React-based text utility app for analyzing, transforming, and practicing typing. Word count, character count, case conversion, and an advanced typing speed helper with timed and copy-typing tests.

## Features

### Text analysis & transformation
- **Word count** and **character count** with live summary
- **Estimated read time** (minutes)
- **Convert to uppercase** / **lowercase**
- **Clear text** and **copy to clipboard**
- **Remove extra spaces**
- **Live preview** of your text

### Typing speed helper
- **Free practice** — Type anything and see live WPM (words per minute) and CPM (characters per minute).
- **Timed tests** — 30 seconds, 1 minute, or 2 minutes. Countdown timer; when time ends you get final WPM and characters typed.
- **Copy-typing test** — Type from a sample prompt; see **accuracy** (correct characters) and **net WPM**. Choose from 3 built-in prompts (pangrams, programming, typography).

### UI
- Light/dark mode toggle
- Card-style layout with gradients and modern buttons
- Responsive summary cards and typing helper panel
- About page with accordion FAQ

## Tech stack

- React 18
- React Router 6
- Bootstrap 5 (CDN)
- Custom CSS (gradients, cards, typing helper styles)

## Getting started

### Prerequisites
- Node.js and npm (or yarn)

### Install and run

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The app will reload on changes.

### Other scripts

| Command | Description |
|--------|-------------|
| `npm test` | Run tests in watch mode |
| `npm run build` | Production build (output in `build/`) |
| `npm run deploy` | Build and deploy to GitHub Pages (via `gh-pages`) |

## Project structure

```
src/
├── App.js           # Router, theme, routes
├── App.css          # Layout, navbar, cards, typing helper styles
├── index.js         # Entry point
├── index.css        # Global styles
└── components/
    ├── Navbar.js    # Navigation + dark mode switch
    ├── TextForm.js  # Main editor, text tools, typing speed helper
    ├── About.js     # About / FAQ accordion
    └── Alert.js     # Toast-style alerts
```

## License

Private / use as you like.
# textutils
# textutils
