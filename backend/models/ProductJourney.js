const mongoose = require('mongoose');

const journeyStepSchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: [
        'Harvested',
        'Quality Checking',
        'Cleaning',
        'Packing',
        'Transportation',
        'Warehouse',
        'Local Shop',
        'Out For Delivery',
        'Delivered',
        'Custom',
      ],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    images: [{ type: String }],
    video: { type: String, default: '' },
    location: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'completed' },
    order: { type: Number, default: 0 },
  },
  { _id: true, timestamps: true }
);

const productJourneySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, unique: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    steps: [journeyStepSchema],
    currentStage: { type: String, default: 'Harvested' },
    estimatedDelivery: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProductJourney', productJourneySchema);
