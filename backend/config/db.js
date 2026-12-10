import mongoose from "mongoose";

let connectionPromise;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI environment variable is not configured");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 0) {
    connectionPromise = undefined;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(uri)
      .then((connection) => {
        console.log(`MongoDB Connected: ${connection.connection.host}`);
        return connection;
      })
      .catch((error) => {
        connectionPromise = undefined;
        console.error(`Error connecting to MongoDB: ${error.message}`);
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
