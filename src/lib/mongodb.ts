import { Db, MongoClient } from 'mongodb';

const globalForMongo = globalThis as unknown as {
  __mongoClientPromise?: Promise<MongoClient>;
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export function resetMongoClient(): void {
  const existing = globalForMongo.__mongoClientPromise;
  globalForMongo.__mongoClientPromise = undefined;
  if (existing) {
    existing.then((client) => client.close().catch(() => {})).catch(() => {});
  }
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  if (!globalForMongo.__mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 15000,
      heartbeatFrequencyMS: 30000,
      retryWrites: true,
      maxPoolSize: 2,
      minPoolSize: 0
    });
    globalForMongo.__mongoClientPromise = client.connect().catch((err) => {
      globalForMongo.__mongoClientPromise = undefined;
      throw err;
    });
  }

  const client = await globalForMongo.__mongoClientPromise;
  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'janaki_ayurvedha_store';
  return client.db(dbName);
}
