const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Fallback to local MongoDB if environment variable is missing
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/resin-ecommerce';
        const conn = await mongoose.connect(mongoURI);
        
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1); // Exit process with failure
    }
};

module.exports = connectDB;
