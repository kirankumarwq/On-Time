# On-Time

> **Finish what matters, right on time.**
> Smart quick-capture, Kanban flow, focus timer, and calm daily planning—private and offline-ready in your browser.

A fast, zero-backend task manager built for GitHub Pages with PWA install support, full dynamic gradient theming, and local-first storage.

**Live demo:** <https://kirankumarwq.github.io/On-Time/>

## Features

### Personalized Onboarding & Theme Studio

* **Split-Screen Entry Page:** First-visit profile setup with live preview, dynamic 0% → 100% setup checklist, starter list selection (`Work`, `Study`), and a skip option.

* **Profile Avatars & Photo Upload:** Choose initials, 5 built-in SVG avatars (*Orbit*, *Wave*, *Leaf*, *Peak*, *Spark*), or upload a custom photo (auto-resized and cropped locally in the browser).

* **Full-Interface Dynamic Gradients:** Pick from 6 presets (*Indigo*, *Ocean*, *Emerald*, *Sunset*, *Violet*, *Graphite*) or build a custom 2-color gradient that re-themes the entire interface—backgrounds, borders, active pills, scrollbars, buttons, and highlights—in both Light and Dark modes.

* **Circular Dark/Light Wipe:** Smooth View Transitions API radial theme reveal from the toggle button (respects `prefers-reduced-motion`).

* **Time-Aware Launch Greeting:** Greets you with *Good morning*, *Good afternoon*, or *Good evening* and your name when launching your workspace.

* **Interactive 4-Step Product Tour:** Spotlights Quick Add, the stats strip, **Pick Next Task**, and the **Profile & Theme Studio** after onboarding, with a **Replay App Tour** option inside the Shortcuts modal.

* **In-App Studio Controls:** Update your name, avatar, theme gradient, Light/Dark mode, Cozy/Compact density, or replay the setup screen anytime.

### Smart Task Management

* **Smart Views & Lists:** `Today`, `Upcoming`, `Starred`, `All Tasks`, `Completed`, priority filters, and custom color-coded lists with `+ New List`.

* **Natural-Language Quick Add:** Auto-parses dates, times, priorities, lists, duration, and energy tags as you type:

  * Example: `Renew SSL tomorrow 10am !high #Work 30m @deep`

  * Supports `today`, `tomorrow`/`tmr`, `next week`, weekdays, times (`10am`, `14:00`), priorities (`!high`, `!med`, `!low`, `!p1`–`!p3`), `#List`, durations (`15m`, `30m`, `1h`), and energy tags (`@deep`, `@quick`, `@low`).

* **3 Responsive Layout Modes:**

  * **List** with view-scoped live stats (`In View`, `Pending`, `Overdue`, `Completed`).

  * **Kanban Board** with drag-and-drop columns (`To Do`, `In Progress`, `Done`).

  * **Calendar** with a 7-column month grid on desktop and a scrollable 14-day dot-indicated strip with readable task cards on mobile.

* **Custom Animated Pickers:** Clean in-app popovers for date, time, and select options—no native OS rectangular dropdowns.

* **Task Details Drawer:** Edit notes, due date/time, priority, status, recurrence (`Daily`, `Weekly`, `Monthly`), and subtasks with progress tracking. Unchecking or undoing a completed recurring task cleanly removes the auto-spawned next occurrence.

### Differentiating Focus & Planning Tools

* **Pick Next Task:** Recommends what to work on next based on your available time and current energy level, with shuffle, Focus, and Details shortcuts.

* **Morning Overdue Rollover:** Calm triage banner and modal to move overdue items to `Today`, `Tomorrow`, delete them, or move all to `Today` in one click.

* **Copy Daily Summary:** Generates a ready-to-paste standup/status summary of your day with clipboard fallback support.

* **Built-in Focus Timer:** `25m Focus` / `5m Break` / `15m Long Break` Pomodoro timer with an optional Web Audio chime.

### Data Portability & Accessibility

* **Local-First Storage:** Everything stays in your browser's `localStorage` with zero accounts or tracking.

* **Import & Export:** Export tasks as JSON or CSV, and import JSON backups.

* **Undo & Confirmations:** Undo toast on delete and custom confirmation modal for bulk clears.

* **PWA & SEO Ready:** Includes `manifest.json`, service worker (`sw.js`), Open Graph / Twitter Card metadata, canonical URL, and inline SVG favicon.

## Keyboard Shortcuts

| Key | Action |
| ----- | ----- |
| `N` | Quick-add task |
| `/` | Search tasks |
| `1` `2` `3` | Switch between List / Board / Calendar |
| `T` | Toggle Dark / Light mode |
| `Esc` | Close active panel, modal, or tour |

## Project Structure

```
On-Time/
├── index.html      # App markup, onboarding screen, modals, SEO & meta tags
├── style.css       # Dynamic gradient theme engine, custom popovers, tour & animations
├── app.js          # State, NLP parser, views, drag-and-drop, timer, onboarding & tour logic
├── manifest.json   # PWA web app manifest
├── sw.js           # Service worker for offline caching
└── README.md       # Project documentation
```

## Deploy to GitHub Pages

1. Replace the files in your `On-Time` repository with:

   * `index.html`

   * `style.css`

   * `app.js`

   * `manifest.json`

   * `sw.js`

   * `README.md`

2. Commit and push to `main`.

3. GitHub Pages automatically deploys the updated site to `https://kirankumarwq.github.io/On-Time/`.

## Author

Built by **Kiran Kumar**.
