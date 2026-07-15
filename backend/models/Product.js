const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    images: [{ type: String }],
    videos: [
      {
        url: { type: String },
        title: { type: String },
        type: { type: String, enum: ['packing', 'manufacturing', 'craft', 'farm', 'other'], default: 'other' },
      },
    ],

    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    unit: { type: String, default: 'piece' },
    sku: { type: String, unique: true, sparse: true },

    tags: [{ type: String }],
    location: { type: String, default: '' },

    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    numSold: { type: Number, default: 0 },
    views: { type: Number, default: 0 },

    qrCode: { type: String, default: '' },
    journeyUrl: { type: String, default: '' },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ seller: 1 });
productSchema.index({ price: 1 });

productSchema.virtual('finalPrice').get(function () {
  return this.discountPrice && this.discountPrice > 0 ? this.discountPrice : this.price;
});
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

productSchema.pre('save', async function (next) {
  if (this.isModified('name') || this.isNew) {
    const base = slugify(this.name, { lower: true, strict: true });
    this.slug = `${base}-${Math.random().toString(36).slice(2, 8)}`;
  }
  if (!this.sku) {
    this.sku = `SKU-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
