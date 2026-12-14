import { Schema, model, models, type HydratedDocument, type Model } from 'mongoose';

export const EVENT_MODES = ['online', 'offline', 'hybrid'] as const;
export type EventMode = (typeof EVENT_MODES)[number];

/** Plain event shape: used for schema typing, `.lean()` results and props. */
export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // Normalized to YYYY-MM-DD
  time: string; // Normalized to 24-hour HH:MM
  mode: EventMode;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type EventDocument = HydratedDocument<IEvent>;

// `required` rejects empty strings, and `trim` runs first, so whitespace-only values fail too.
const requiredString = (label: string) => ({
  type: String,
  required: [true, `${label} is required`] as [boolean, string],
  trim: true,
});

// Arrays default to [], which `required` accepts, so enforce at least one non-blank item.
const nonEmptyStringArray = (label: string) => ({
  type: [{ type: String, trim: true }],
  required: [true, `${label} is required`] as [boolean, string],
  validate: {
    validator: (items: string[]) => items.length > 0 && items.every((item) => item.length > 0),
    message: `${label} must contain at least one non-empty item`,
  },
});

const EventSchema = new Schema<IEvent>(
  {
    title: { ...requiredString('Title'), maxlength: [100, 'Title cannot exceed 100 characters'] },
    // Set by the pre-save hook; `unique` creates the unique index.
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: {
      ...requiredString('Description'),
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    overview: { ...requiredString('Overview'), maxlength: [500, 'Overview cannot exceed 500 characters'] },
    image: requiredString('Image URL'),
    venue: requiredString('Venue'),
    location: requiredString('Location'),
    date: requiredString('Date'),
    time: requiredString('Time'),
    mode: {
      ...requiredString('Mode'),
      lowercase: true,
      enum: { values: EVENT_MODES, message: 'Mode must be online, offline, or hybrid' },
    },
    audience: requiredString('Audience'),
    agenda: nonEmptyStringArray('Agenda'),
    organizer: requiredString('Organizer'),
    tags: nonEmptyStringArray('Tags'),
  },
  { timestamps: true } // Adds createdAt and updatedAt
);

EventSchema.index({ date: 1, mode: 1 });

/**
 * Runs after schema validation, so required fields are already present.
 * Throwing here aborts the save and rejects the `save()`/`create()` promise.
 */
EventSchema.pre('save', function () {
  // Only regenerate the slug when the title changes, so existing URLs stay stable.
  if (this.isNew || this.isModified('title')) {
    this.slug = generateSlug(this.title);
  }

  if (this.isModified('date')) {
    this.date = normalizeDate(this.date);
  }

  if (this.isModified('time')) {
    this.time = normalizeTime(this.time);
  }
});

/** "Next.js 16: What's New?" -> "nextjs-16-whats-new" */
function generateSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // Strip accents (é -> e)
    .replace(/[^a-z0-9\s-]/g, '') // Drop remaining special characters
    .trim()
    .replace(/[\s-]+/g, '-') // Collapse spaces/hyphens into a single hyphen
    .replace(/^-|-$/g, '');

  if (!slug) {
    throw new Error('Title must contain at least one letter or number to generate a slug');
  }
  return slug;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * Normalizes a date to ISO YYYY-MM-DD without letting the server's timezone shift the day.
 * - ISO dates and timestamps ("2025-11-07", "2025-11-07T00:00:00Z", "...T23:00-05:00"):
 *   keep the calendar date as written, after checking it exists (rejects 2025-02-30).
 * - Other formats ("Nov 7, 2025"): parsed as local dates and read back with local getters.
 */
function normalizeDate(input: string): string {
  const value = input.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(value);

  if (iso) {
    const [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    const calendarDate = new Date(Date.UTC(year, month - 1, day));
    const isRealDay =
      calendarDate.getUTCFullYear() === year &&
      calendarDate.getUTCMonth() === month - 1 &&
      calendarDate.getUTCDate() === day;
    // For timestamps, also require the full value to parse (rejects e.g. "T25:00").
    if (!isRealDay || (iso[4] && Number.isNaN(new Date(value).getTime()))) {
      throw new Error(`Invalid date: "${input}"`);
    }
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date: "${input}"`);
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Normalizes "9:00 AM", "09:00am" or "21:00" to 24-hour "HH:MM". */
function normalizeTime(input: string): string {
  const match = /^(\d{1,2}):(\d{2})\s*([AaPp][Mm])?$/.exec(input.trim());
  if (!match) {
    throw new Error(`Invalid time: "${input}". Use HH:MM or HH:MM AM/PM`);
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toUpperCase();

  if (minutes > 59) {
    throw new Error(`Invalid time: "${input}"`);
  }

  if (period) {
    // 12-hour clock: hours must be 1-12; 12 AM is midnight, 12 PM is noon.
    if (hours < 1 || hours > 12) throw new Error(`Invalid time: "${input}"`);
    if (period === 'AM' && hours === 12) hours = 0;
    if (period === 'PM' && hours !== 12) hours += 12;
  } else if (hours > 23) {
    throw new Error(`Invalid time: "${input}"`);
  }

  return `${pad(hours)}:${pad(minutes)}`;
}

// Reuse the compiled model across Next.js hot reloads instead of recompiling it.
const Event = (models.Event as Model<IEvent> | undefined) ?? model<IEvent>('Event', EventSchema);

export default Event;
