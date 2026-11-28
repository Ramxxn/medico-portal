import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

const uri = process.env.MONGODB_URI

const connectDB = async () => {
    if (!uri) throw new Error('MONGODB_URI is required')
    await mongoose.connect(uri)
    mongoose.connection.on('connected', () => console.log(`database connected to ${uri}`))
}

export default connectDB