import { Injectable, computed, signal } from '@angular/core';

// Shared state keeps favorites when navigating to a different page.
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly ids = signal<number[]>([]);
  readonly count = computed(() => this.ids().length);
}
