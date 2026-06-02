import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Flight } from '../../core/models/flight.model';

@Component({
  selector: 'app-flight-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './flight-details.component.html',
  styleUrls: ['./flight-details.component.css'],
})
export class FlightDetailsComponent {
  @Input() flight: Flight | null = null;
}
