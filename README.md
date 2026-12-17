# Store_VM

Interactive retail **Store Visual Merchandising (VM)** web application built with React and Vite.

## Features

- **Store & Floor Selection** — Pick a store and floor to view its floor plan.
- **Interactive 2D Floor Plan** — Displays garment rails, trial rooms, billing counter, and store entrance with read-only floor KPIs.
- **Responsive UI** — Adapts across desktop, tablet, and mobile viewports with light/dark theme support and accessible tooltips.
- **Modular Pages** *(staged in `src/pages/`)* — Dedicated views for `Set Up VM`, `Product ROS`, and `Rail ROS`.

## Prerequisites

- **Node.js** `^20.19.0` or `>=22.12.0` (required by Vite 8 / Rolldown)
- **npm**

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint across the project

## Project Structure

```text
├── public/
│   ├── favicon.svg        # Store_VM brand icon
│   └── icons.svg
├── src/
│   ├── components/        # Garment, Rail, Panel, Kpi, Num, Tip
│   ├── pages/             # SetupVmPage, ProductRosPage, RailRosPage
│   ├── App.jsx            # Routing, state, and main screens
│   ├── data.js            # Sample stores, rails, and product catalogue
│   ├── main.jsx           # Application entry point
│   └── styles.css         # Theme tokens, layout, and animations
├── index.html
└── vite.config.js
```
