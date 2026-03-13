import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const connect = await mongoose.connect(process.env.MONGO_URI)
        console.log(`MongoDB conected :${connect.connection.host} `)
    } catch (error) {

        console.error(`MongoDb connection failed ${error.message}` )

        process.exit(1)
        
    }
}

export default connectDB;