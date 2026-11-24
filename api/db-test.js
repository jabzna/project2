
import { MongoClient } from "mongodb";

let clientPromise;

async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function GET() {
  try {
    const client = await connectToDatabase();

    await client.db("admin").command({ ping: 1 });

    return Response.json({
      success: true,
      message: "Scribble successfully connected to MongoDB!",
      database: "MongoDB Atlas"
    });

  } catch (error) {
    console.error("MongoDB connection error:", error);

    return Response.json({
      success: false,
      message: "Database connection failed. Check your Vercel logs."
    }, { status: 500 });
  }
}
