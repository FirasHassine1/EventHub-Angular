import { Component, computed, input } from '@angular/core';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EVENTS } from '../event-list/event-list';
@Component({selector:'app-event-details', imports:[RouterLink, CurrencyPipe, DatePipe, UpperCasePipe], templateUrl:'./event-details.html', styleUrl:'./event-details.css'})
export class EventDetails {
  // The router binds :id to this input signal.
  readonly id = input<string>();
  readonly event = computed(() => EVENTS.find(event => String(event.id) === this.id()));
}
