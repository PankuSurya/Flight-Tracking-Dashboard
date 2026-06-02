import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';
import * as L from 'leaflet';
import { Flight } from '../../core/models/flight.model';

@Component({
  selector: 'app-flight-map',
  standalone: true,
  templateUrl: './flight-map.component.html',
  styleUrls: ['./flight-map.component.css'],
})
export class FlightMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) flights: Flight[] = [];
  @Input() selectedFlight: Flight | null = null;
  @Output() flightSelected = new EventEmitter<Flight>();

  private map?: L.Map;
  private markerLayer = L.layerGroup();
  private airportLayer = L.layerGroup();
  private routeLayer = L.layerGroup();

  ngAfterViewInit(): void {
    this.map = L.map('flight-map', {
      center: [39.8283, -98.5795],
      zoom: 4,
      minZoom: 3,
      maxZoom: 9,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    this.markerLayer.addTo(this.map);
    this.airportLayer.addTo(this.map);
    this.routeLayer.addTo(this.map);
    this.renderMap();

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) {
      return;
    }

    if (changes['flights'] || changes['selectedFlight']) {
      this.renderMap();
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private renderMap(): void {
    this.renderFlightMarkers();
    this.renderSelectedRoute();
  }

  private renderFlightMarkers(): void {
    this.markerLayer.clearLayers();
    this.airportLayer.clearLayers();

    const airportCodes = new Set<string>();

    this.flights.forEach((flight) => {
      const selected = this.selectedFlight?.id === flight.id;
      const marker = L.marker([flight.currentPosition.lat, flight.currentPosition.lng], {
        icon: this.createFlightIcon(flight, selected),
        title: `${flight.callsign} ${flight.origin.code}-${flight.destination.code}`,
      });

      marker
        .bindPopup(this.createPopupContent(flight), { closeButton: false, offset: L.point(0, -8) })
        .on('click', () => this.flightSelected.emit(flight));

      this.markerLayer.addLayer(marker);

      [flight.origin, flight.destination].forEach((airport) => {
        if (airportCodes.has(airport.code)) {
          return;
        }

        airportCodes.add(airport.code);
        this.airportLayer.addLayer(
          L.circleMarker([airport.lat, airport.lng], {
            radius: 4,
            color: '#2563eb',
            fillColor: '#dbeafe',
            fillOpacity: 0.9,
            weight: 1,
          }).bindTooltip(`${airport.code} - ${airport.city}`, { direction: 'top' }),
        );
      });
    });
  }

  private renderSelectedRoute(): void {
    this.routeLayer.clearLayers();

    if (!this.selectedFlight || !this.map) {
      return;
    }

    const { origin, destination, currentPosition } = this.selectedFlight;
    const routePoints: L.LatLngExpression[] = [
      [origin.lat, origin.lng],
      [currentPosition.lat, currentPosition.lng],
      [destination.lat, destination.lng],
    ];
    const directRoute: L.LatLngExpression[] = [
      [origin.lat, origin.lng],
      [destination.lat, destination.lng],
    ];

    L.polyline(directRoute, {
      color: '#64748b',
      weight: 2,
      opacity: 0.45,
      dashArray: '8 8',
    }).addTo(this.routeLayer);

    L.polyline(routePoints, {
      color: '#0f766e',
      weight: 4,
      opacity: 0.95,
    }).addTo(this.routeLayer);

    L.circleMarker([origin.lat, origin.lng], this.endpointStyle('#1d4ed8')).addTo(this.routeLayer);
    L.circleMarker([destination.lat, destination.lng], this.endpointStyle('#be123c')).addTo(this.routeLayer);

    const bounds = L.latLngBounds(directRoute);
    this.map.fitBounds(bounds, { padding: [56, 56], maxZoom: 5 });
  }

  private createFlightIcon(flight: Flight, selected: boolean): L.DivIcon {
    const statusClass = flight.status.toLowerCase();
    const selectedClass = selected ? ' selected' : '';

    return L.divIcon({
      className: '',
      html: `<button class="flight-pin ${statusClass}${selectedClass}" aria-label="${flight.callsign} ${flight.status}">
        <span class="flight-pin__aircraft">✈</span>
        <span class="flight-pin__label">${flight.callsign}</span>
      </button>`,
      iconSize: [92, 34],
      iconAnchor: [46, 17],
    });
  }

  private createPopupContent(flight: Flight): string {
    return `
      <div class="map-popup">
        <strong>${flight.flightNumber}</strong>
        <span>${flight.callsign}</span>
        <span>${flight.origin.code} to ${flight.destination.code}</span>
        <b>${flight.status}</b>
      </div>
    `;
  }

  private endpointStyle(color: string): L.CircleMarkerOptions {
    return {
      radius: 7,
      color,
      fillColor: '#ffffff',
      fillOpacity: 1,
      weight: 3,
    };
  }
}
