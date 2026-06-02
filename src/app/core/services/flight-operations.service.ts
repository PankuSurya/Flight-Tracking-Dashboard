import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { MOCK_FLIGHTS } from '../data/mock-flights';
import { Flight, FlightFilters, FlightKpis } from '../models/flight.model';

const DEFAULT_FILTERS: FlightFilters = {
  callsign: '',
  status: 'All',
  origin: 'All',
  destination: 'All',
};

@Injectable({ providedIn: 'root' })
export class FlightOperationsService {
  private readonly flightsSubject = new BehaviorSubject<Flight[]>(MOCK_FLIGHTS);
  private readonly selectedFlightSubject = new BehaviorSubject<Flight | null>(MOCK_FLIGHTS[0]);
  private readonly filtersSubject = new BehaviorSubject<FlightFilters>(DEFAULT_FILTERS);

  readonly flights$ = this.flightsSubject.asObservable();
  readonly selectedFlight$ = this.selectedFlightSubject.asObservable();
  readonly filters$ = this.filtersSubject.asObservable();

  readonly filteredFlights$: Observable<Flight[]> = combineLatest([
    this.flights$,
    this.filters$,
  ]).pipe(
    map(([flights, filters]) => this.applyFilters(flights, filters)),
  );

  readonly kpis$: Observable<FlightKpis> = this.flights$.pipe(
    map((flights) => ({
      total: flights.length,
      active: flights.filter((flight) => flight.status === 'Active' || flight.status === 'Boarding').length,
      delayed: flights.filter((flight) => flight.status === 'Delayed').length,
      arrived: flights.filter((flight) => flight.status === 'Arrived').length,
    })),
  );

  readonly originOptions$: Observable<string[]> = this.flights$.pipe(
    map((flights) => this.uniqueAirportCodes(flights.map((flight) => flight.origin.code))),
  );

  readonly destinationOptions$: Observable<string[]> = this.flights$.pipe(
    map((flights) => this.uniqueAirportCodes(flights.map((flight) => flight.destination.code))),
  );

  selectFlight(flight: Flight): void {
    this.selectedFlightSubject.next(flight);
  }

  updateFilters(filters: FlightFilters): void {
    this.filtersSubject.next(filters);
  }

  resetFilters(): void {
    this.filtersSubject.next(DEFAULT_FILTERS);
  }

  private applyFilters(flights: Flight[], filters: FlightFilters): Flight[] {
    const callsign = filters.callsign.trim().toLowerCase();

    return flights.filter((flight) => {
      const matchesCallsign =
        !callsign ||
        flight.callsign.toLowerCase().includes(callsign) ||
        flight.flightNumber.toLowerCase().includes(callsign);
      const matchesStatus = filters.status === 'All' || flight.status === filters.status;
      const matchesOrigin = filters.origin === 'All' || flight.origin.code === filters.origin;
      const matchesDestination =
        filters.destination === 'All' || flight.destination.code === filters.destination;

      return matchesCallsign && matchesStatus && matchesOrigin && matchesDestination;
    });
  }

  private uniqueAirportCodes(codes: string[]): string[] {
    return ['All', ...Array.from(new Set(codes)).sort()];
  }
}
