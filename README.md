# Mumbai AQI Dashboard

A React + Vite + TypeScript dashboard visualizing air quality and weather data for the Mumbai Metropolitan Region. 

![Dashboard Top Half](public/dashboard-top.jpeg)
<br>
![Dashboard Bottom Half](public/dashboard-bottom.jpeg)
## Overview
This is a production-ready rewrite of a single-file prototype, maintaining 1:1 visual parity while migrating to a modern, typed React architecture.

- **Stack**: React 18, Vite, TypeScript, Tailwind CSS
- **State**: Zustand (global filter state)
- **Data**: PapaParse for runtime CSV parsing and typed array generation
- **Charts**: Custom-built SVG charts for maximum fidelity to the design spec

## Data Source & Methodology
- Data represents daily readings from 10 CAAQM monitoring stations in the Mumbai Metropolitan Region (1 Jan 2023 – 31 Dec 2025).
- **Public CPCB CAAQM data, Mumbai region, 2023–25**. This is a synthetic-safe dataset suitable for academic or portfolio projects.
- **Methodology**: AQI is calculated as the maximum of individual pollutant sub-indices (PM2.5 and PM10 being dominant here) per the CPCB National AQI method.
- **Caveat**: In this data extract, readings for the BKC station currently mirror Bandra exactly. The station remains in the UI for completeness.

## Local Setup
1. Clone the repository
2. Run `npm install`
3. Start the dev server with `npm run dev`

## Deployment
This project is configured to deploy as a static site to GitHub Pages via GitHub Actions.
