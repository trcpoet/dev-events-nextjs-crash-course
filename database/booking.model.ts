import { Schema, model, models, type HydratedDocument, type Model, type Types } from 'mongoose';
import Event from './event.model';

/** Plain booking shape: used for schema typing and `.lean()` results. */
export interface IBooking {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingDocument = HydratedDocument<IBooking>;

// Practical email check: one "@", no spaces, and a dotted domain such as example.com.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// RFC 5321 address limit. Checked before the regex, whose matching time grows
// quadratically with input length, so oversized input can't stall the server.
const MAX_EMAIL_LENGTH = 254;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true, // Stored lowercase so the unique index below is case-insensitive
      validate: {
        validator: (email: string) => email.length <= MAX_EMAIL_LENGTH && EMAIL_REGEX.test(email),
        message: 'Please provide a valid email address',
      },
    },
  },
  { timestamps: true } // Adds createdAt and updatedAt
);

// Bookings are almost always looked up by event.
BookingSchema.index({ eventId: 1 });
// One booking per email per event; a duplicate fails with error code 11000.
BookingSchema.index({ eventId: 1, email: 1 }, { unique: true, name: 'uniq_event_email' });

/**
 * MongoDB doesn't enforce references, so check the event exists before saving.
 * Schema validation has already cast eventId to an ObjectId, so a malformed ID
 * never reaches this hook, and real database errors propagate unchanged.
 */
BookingSchema.pre('save', async function () {
  if (!this.isNew && !this.isModified('eventId')) return;

  const eventExists = await Event.exists({ _id: this.eventId });
  if (!eventExists) {
    throw new Error(`Event with ID ${this.eventId.toString()} does not exist`);
  }
});

// Reuse the compiled model across Next.js hot reloads instead of recompiling it.
const Booking = (models.Booking as Model<IBooking> | undefined) ?? model<IBooking>('Booking', BookingSchema);

export default Booking;
