import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CampusEvent } from '../event';
import { EventCard } from '../event-card/event-card';
import { FavoritesService } from '../favorites.service';

// The dataset is defined in EventList and exported for direct details links.
export const EVENTS: CampusEvent[] = [
  { id: 1, title: 'TypeScript Workshop', category: 'Workshop', date: '2027-01-15', place: 'Campus · Lab A', price: 0, imageUrl: 'assets/typescript.svg', description: 'Learn TypeScript basics through hands-on exercises. Practice types, interfaces and functions with other students. Bring your laptop.' },
  { id: 2, title: 'Design Thinking Lab', category: 'Workshop', date: '2027-01-19', place: 'Innovation Room', price: 15, imageUrl: 'assets/design.svg', description: 'Work in small teams to explore a real problem, sketch ideas and create a simple prototype. Materials are included.' },
  { id: 3, title: 'Careers in Tech', category: 'Talk', date: '2027-01-23', place: 'Main Auditorium', price: 0, imageUrl: 'assets/careers.svg', description: 'Meet technology professionals and learn how to prepare for internships, interviews and your first job. Includes a question-and-answer session.' },
  { id: 4, title: 'Campus Football Cup', category: 'Sport', date: '2027-01-28', place: 'Campus Sports Field', price: 10, imageUrl: 'assets/football.svg', description: 'Join a friendly campus football tournament. Students of all skill levels are welcome to participate or cheer for their teams.' },
  { id: 5, title: 'Coffee & Code Meetup', category: 'Meetup', date: '2027-02-03', place: 'Student Lounge', price: 0, imageUrl: 'assets/meetup.svg', description: 'Meet fellow developers, share personal projects and discuss what you are learning. No experience is required.' },
  { id: 6, title: 'Campus Hackathon', category: 'Competition', date: '2027-02-13', place: 'Innovation Hub', price: 20, imageUrl: 'assets/hackathon.svg', description: 'Build a creative solution to a campus challenge in teams. Present your prototype to a jury at the end of the event.' }
];

@Component({ selector: 'app-event-list', imports: [EventCard, FormsModule], templateUrl: './event-list.html', styleUrl: './event-list.css' })
export class EventList {
  private readonly favoritesStore = inject(FavoritesService);
  readonly events = signal<CampusEvent[]>(EVENTS);
  readonly favorites = this.favoritesStore.ids;
  readonly favoriteCount = this.favoritesStore.count;
  readonly selectedCategory = signal('All');
  readonly search = signal('');
  readonly favoritesOnly = signal(false);
  readonly categories = ['All', ...new Set(EVENTS.map(event => event.category))];

  readonly filteredEvents = computed(() => this.events().filter(event => {
    const query = this.search().trim().toLowerCase();
    return (this.selectedCategory() === 'All' || event.category === this.selectedCategory()) &&
      (!this.favoritesOnly() || this.favorites().includes(event.id)) &&
      `${event.title} ${event.place} ${event.category}`.toLowerCase().includes(query);
  }));

  toggleFavorite(id: number): void {
    this.favorites.update(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  toggleFavoritesOnly(): void { this.favoritesOnly.update(value => !value); }

  resetFilters(): void {
    this.selectedCategory.set('All');
    this.search.set('');
    this.favoritesOnly.set(false);
  }
}
