import dbConnect from './dbConnect';

/**
 * Connect to MongoDB database.
 * Re-exports the cached Mongoose connection pool for Next.js API routes and Server Components.
 */
export async function connectToDatabase() {
  return await dbConnect();
}

export default dbConnect;
