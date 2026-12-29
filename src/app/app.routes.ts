import { Routes } from '@angular/router';
import { EventList } from './event-list/event-list';
import { EventDetails } from './event-details/event-details';
import { NotFound } from './not-found/not-found';
export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: 'events', component: EventList, title: 'Events | EventHub' },
  { path: 'events/:id', component: EventDetails, title: 'Event details | EventHub' },
  { path: 'about', loadComponent: () => import('./about/about').then(module => module.About), title: 'About | EventHub' },
  { path: '**', component: NotFound, title: 'Page not found | EventHub' }
];
