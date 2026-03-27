const mongoose = require('mongoose');

let hasConnected = false;
let connectionPromise = null;

const connectDB = async () => {
	if (hasConnected || mongoose.connection.readyState === 1) {
		return mongoose.connection;
	}

	if (connectionPromise) {
		return connectionPromise;
	}

	const mongoUri = process.env.MONGODB_URI;
	if (!mongoUri) {
		throw new Error('MONGODB_URI is required');
	}

	connectionPromise = mongoose
		.connect(mongoUri, {
			serverSelectionTimeoutMS: 5000,
			socketTimeoutMS: 45000
		})
		.then(() => {
			hasConnected = true;
			return mongoose.connection;
		})
		.catch((error) => {
			connectionPromise = null;
			throw error;
		});

	return connectionPromise;
};

module.exports = connectDB;
