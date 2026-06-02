# Flight Tracking & Operations Dashboard

A responsive Angular 17 aviation operations dashboard for monitoring live flight activity on a Leaflet map. The app uses mock flight data, reactive filters, KPI cards, route highlighting, and a professional operations side panel.

## Tech Stack

- Angular 17.3
- TypeScript
- Reactive Forms
- Angular Router
- RxJS
- Leaflet Maps
- Mock TypeScript data

## Features

- Interactive Leaflet map with 20 mock flights.
- Flight markers show flight number, callsign, origin, destination, and status in map popups.
- Selecting a flight centers the map and draws the route between origin and destination.
- Flight details panel displays callsign, aircraft type, airports, status, ETD, and ETA.
- KPI cards show total, active, delayed, and arrived flights.
- Search by callsign or flight number.
- Filter by status, origin airport, and destination airport.
- Responsive layout for desktop and tablet screens.
- Airport endpoint markers and route progress indicator.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm start
```

Open:

```text
http://localhost:4200
```

Build for production:

```bash
npm run build
```

The production build is generated in:

```text
dist/flight-tracking-dashboard
```

## Project Structure

```text
src/app/core/data/mock-flights.ts
src/app/core/models/flight.model.ts
src/app/core/services/flight-operations.service.ts
src/app/features/dashboard
src/app/features/flight-map
src/app/features/flight-details
```

## Design Explanation

See [DESIGN.md](./DESIGN.md) for the 1-2 page design and architecture explanation.

## Screenshots / Demo

Run the app locally and capture the dashboard at `http://localhost:4200`. Suggested screenshots:

- Full desktop dashboard with KPI cards, map, and side panel.
- Selected flight route highlighted on the map.
- Filtered queue using callsign, status, origin, or destination.

## Submission Notes

Use the required email subject exactly:

```text
Flight Tracking & Operations Dashboard
```
