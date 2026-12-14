import mongoose, { type ConnectOptions, type Mongoose } from 'mongoose';

/**
 * Shape of the cached connection state.
 * - `conn`: the resolved Mongoose instance once connected.
 * - `promise`: the in-flight connection attempt, shared by concurrent callers.
 */
type MongooseCache = {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

/**
 * In development, Next.js hot reloading re-evaluates modules, which would open a
 * new connection on every change. Storing the cache on `globalThis` keeps it alive
 * across reloads. In production the module is evaluated once, so this is just a
 * regular module-level cache.
 */
declare global {
  // `var` (not let/const) is required to add a property to the global scope.
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = (globalThis.mongooseCache ??= {
  conn: null,
  promise: null,
});

const options: ConnectOptions = {
  // Fail fast instead of queueing queries while disconnected.
  bufferCommands: false,
  // Surface unreachable-cluster errors (e.g. IP not allowlisted) in 10s instead of 30s.
  serverSelectionTimeoutMS: 10_000,
};

/**
 * Returns a connected Mongoose instance, reusing the cached connection when available.
 * Safe to call at the start of every route handler or server action.
 */
async function connectDB(): Promise<Mongoose> {
  // Fast path: already connected.
  if (cached.conn) {
    return cached.conn;
  }

  // Start a single connection attempt; concurrent callers await the same promise.
  if (!cached.promise) {
    // Read the URI lazily so a missing variable fails at request time, not at import/build time.
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    cached.promise = mongoose.connect(uri, options);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear the failed attempt so the next call can retry.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectDB;
