const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    userId: { type: String, default: 'sarah-miller' }, // Hardcoded for this demo, would normally reference User model
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['pending', 'taken', 'missed'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Medicine', medicineSchema);
