import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { combineLatest, startWith } from 'rxjs';
import { FlightDetailsComponent } from '../flight-details/flight-details.component';
import { FlightMapComponent } from '../flight-map/flight-map.component';
import { Flight, FlightFilters, FlightStatus } from '../../core/models/flight.model';
import { FlightOperationsService } from '../../core/services/flight-operations.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FlightMapComponent, FlightDetailsComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  private readonly flightOperations = inject(FlightOperationsService);
  private readonly formBuilder = inject(FormBuilder);

  readonly statusOptions: Array<FlightStatus | 'All'> = [
    'All',
    'Scheduled',
    'Boarding',
    'Active',
    'Delayed',
    'Arrived',
  ];

  readonly filtersForm = this.formBuilder.nonNullable.group({
    callsign: [''],
    status: ['All' as FlightStatus | 'All'],
    origin: ['All'],
    destination: ['All'],
  });

  readonly flights$ = this.flightOperations.filteredFlights$;
  readonly selectedFlight$ = this.flightOperations.selectedFlight$;
  readonly kpis$ = this.flightOperations.kpis$;
  readonly originOptions$ = this.flightOperations.originOptions$;
  readonly destinationOptions$ = this.flightOperations.destinationOptions$;
  readonly viewModel$ = combineLatest({
    flights: this.flights$,
    selectedFlight: this.selectedFlight$,
    kpis: this.kpis$,
    originOptions: this.originOptions$,
    destinationOptions: this.destinationOptions$,
  });

  ngOnInit(): void {
    this.filtersForm.valueChanges
      .pipe(startWith(this.filtersForm.getRawValue()))
      .subscribe((filters) => this.flightOperations.updateFilters(filters as FlightFilters));
  }

  selectFlight(flight: Flight): void {
    this.flightOperations.selectFlight(flight);
  }

  resetFilters(): void {
    this.filtersForm.reset({
      callsign: '',
      status: 'All',
      origin: 'All',
      destination: 'All',
    });
  }

  trackByFlightId(_: number, flight: Flight): string {
    return flight.id;
  }
}
