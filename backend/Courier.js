const mongoose = require('mongoose');

const courierSchema = new mongoose.Schema({
  name: String,
  phone: String,
  vehicle: String,
  status: { type: String, default: 'available' }, // available | busy
  currentLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0,0] } // [lng, lat]
  },
}, { timestamps: true });

courierSchema.index({ currentLocation: "2dsphere" }); // GeoSpatial Index

module.exports = mongoose.model('Courier', courierSchema);

