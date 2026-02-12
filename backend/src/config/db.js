const mongoose = require('mongoose');

let hasConnected = false;

const connectDB = async () => {
	if (hasConnected || mongoose.connection.readyState === 1) {
		return mongoose.connection;
	}

	const mongoUri = process.env.MONGODB_URI;
	if (!mongoUri) {
		throw new Error('MONGODB_URI is required');
	}

	await mongoose.connect(mongoUri);
	hasConnected = true;
	return mongoose.connection;
};

module.exports = connectDB;
