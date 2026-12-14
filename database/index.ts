// Single import point for models and their types: import { Event, type IEvent } from '@/database'
export { default as Event, EVENT_MODES } from './event.model';
export { default as Booking } from './booking.model';

export type { IEvent, EventDocument, EventMode } from './event.model';
export type { IBooking, BookingDocument } from './booking.model';
