const mongoose = require('mongoose');

const shipmentStepSchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    location: { type: String, default: '' },
    timestamp: { type: Date },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    currentStatus: {
      type: String,
      enum: ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'],
      default: 'Processing',
    },
    currentLocation: { type: String, default: '' },
    estimatedDelivery: { type: Date },
    steps: [shipmentStepSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
