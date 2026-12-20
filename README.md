# On-Time Task Manager (v2)

A clean, responsive, zero-backend task manager built for GitHub Pages with PWA install support.

## Features
- **Smart Views:** Today, Upcoming, Starred, All Tasks, Completed, Priority filters, and custom color-coded Lists
- **Natural-Language Quick Add:** Type `Renew SSL tomorrow 10am !high #Work` to auto-parse dates, times, priorities, and lists
- **3 Layout Modes:** List, drag-and-drop Kanban Board (`To Do`, `In Progress`, `Done`), and monthly Calendar view
- **Task Details Drawer:** Edit notes, due date/time, priority, status, recurrence (`Daily`, `Weekly`, `Monthly`), and subtasks with progress bar
- **Built-in Focus Timer:** 25m Focus / 5m Break / 15m Long Break Pomodoro timer with Web Audio chime
- **Data Portability:** LocalStorage persistence plus JSON & CSV export and JSON import
- **Undo & Dark Mode:** Undo toast on delete, in-page confirm modal for bulk clear, Light/Dark theme, and keyboard shortcuts (`N`, `/`, `1`–`3`, `T`, `Esc`)

## Deploy to GitHub Pages
1. Replace the files in your `On-Time` repository with:
   - `index.html`
   - `style.css`
   - `app.js`
   - `manifest.json`
   - `sw.js`
2. Commit and push to `main`.
3. GitHub Pages automatically serves the updated app at `https://kirankumarwq.github.io/On-Time/`.
