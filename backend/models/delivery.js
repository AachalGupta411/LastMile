const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Courier' },
  pickup: {
    address: String,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    }
  },
  drop: {
    address: String,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    }
  },
  status: { type: String, default: 'pending' }, // pending | ofd | delivered
  deliveryDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
