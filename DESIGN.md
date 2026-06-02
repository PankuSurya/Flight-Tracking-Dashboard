# Design Explanation

## Product Approach

The dashboard is designed for aviation operations personnel who need fast situational awareness. The map is the primary workspace because aircraft position and route context are the most important signals during monitoring. KPI cards sit above the map to provide a quick operational snapshot, while the right-side panel supports investigation, filtering, and flight-level details without moving the user away from the map.

The visual style is intentionally professional and restrained. The layout uses a light operations-console palette, clear typography, compact spacing, and status colors that are easy to scan: teal for active movement, amber for delayed flights, blue for arrived flights, and slate for scheduled flights. The dashboard avoids decorative marketing sections and instead prioritizes repeated operational workflows: scan, filter, select, inspect, and compare.

## User Experience

The first screen shows the complete operating picture:

- KPI cards summarize total, active, delayed, and arrived flights.
- The Leaflet map plots 20 mock flights using status-aware markers.
- The side panel contains search, filters, selected flight details, and a filtered queue.

Selecting a flight from either the map or the flight list updates the same selected-flight state. The map then centers on the route, draws a highlighted route through the current position, and shows origin and destination endpoints. The details panel updates at the same time with the required operational information: flight number, callsign, aircraft type, origin, destination, current status, estimated departure time, and estimated arrival time.

The filters use Angular Reactive Forms and update the visible flight list and map markers immediately. Users can search by callsign or flight number, then narrow by status, origin airport, and destination airport. A reset action returns the operations queue to the full network view.

## Architecture

The app uses Angular 17 standalone components with routing enabled. The main route loads the dashboard component, which composes the reusable map and flight details components.

The `FlightOperationsService` owns the mock data and dashboard state. It exposes RxJS streams for all flights, filtered flights, selected flight, KPI totals, and airport option lists. This keeps the components focused on presentation and interaction while the service handles filtering and derived operational data.

Key files:

- `src/app/core/data/mock-flights.ts`: 20 mock flights with routes, aircraft, status, timing, and current positions.
- `src/app/core/models/flight.model.ts`: shared TypeScript interfaces and status types.
- `src/app/core/services/flight-operations.service.ts`: state management, filtering, KPI calculation, and selection.
- `src/app/features/dashboard`: dashboard composition, reactive form filters, KPI cards, and flight queue.
- `src/app/features/flight-map`: Leaflet integration, flight markers, route highlighting, airport markers, and map centering.
- `src/app/features/flight-details`: selected-flight details panel.

## Responsiveness and Accessibility

The desktop layout uses a wide map-first grid with a fixed-width side panel. On tablet-sized screens, the map remains prominent while the supporting panels stack below it. Form controls are labeled, buttons have visible focus states, and map markers include accessible labels. The interface uses sufficient contrast, consistent spacing, and stable dimensions to prevent layout shifts during filtering and selection.

## Leaflet Integration

Leaflet renders the interactive map using OpenStreetMap tiles. Flight markers are custom `DivIcon` markers so each marker can display a callsign and status color without external image assets. When a user selects a flight, the component clears the previous route layer, draws a direct route plus a highlighted active route through the flight's current position, marks the origin and destination airports, and fits the map bounds around the route.
