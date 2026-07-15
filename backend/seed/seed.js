/**
 * Seed script for Local Online Marketplace
 * Usage:
 *   npm run seed          -> wipes and re-seeds the database
 *   npm run seed:destroy  -> wipes all collections only
 */
require('dotenv').config();
const mongoose = require('mongoose');
const slugify = require('slugify');
const { faker } = require('@faker-js/faker');
const {
  User,
  Category,
  Product,
  ProductJourney,
  Shipment,
  Order,
  Review,
  Coupon,
} = require('../models');
const { generateProductQRCode } = require('../utils/qrcode');

const CATEGORY_NAMES = [
  'Fruits & Vegetables',
  'Bakery & Bread',
  'Dairy & Cheese',
  'Honey & Preserves',
  'Handmade Crafts',
  'Pottery & Ceramics',
  'Home Decor',
  'Textiles & Apparel',
  'Spices & Condiments',
  'Beverages',
  'Meat & Seafood',
  'Flowers & Plants',
  'Stationery & Art',
  'Wooden Crafts',
  'Organic Snacks',
];

const JOURNEY_STAGES = [
  'Harvested',
  'Quality Checking',
  'Cleaning',
  'Packing',
  'Transportation',
  'Warehouse',
  'Local Shop',
  'Out For Delivery',
  'Delivered',
];

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
  'https://images.unsplash.com/photo-1567306301408-9b74779a11af?w=800',
  'https://images.unsplash.com/photo-1518843875459-f738682238a6?w=800',
  'https://images.unsplash.com/photo-1506617420156-8e4536971650?w=800',
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800',
  'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?w=800',
  'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
  'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=800',
];

const randomImages = (n = 3) =>
  Array.from({ length: n }, () => faker.helpers.arrayElement(SAMPLE_IMAGES));

const log = (...args) => console.log('  ', ...args);

const wipeDatabase = async () => {
  const collections = [User, Category, Product, ProductJourney, Shipment, Order, Review, Coupon];
  for (const Model of collections) {
    await Model.deleteMany({});
  }
  console.log('🗑️  All collections cleared');
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/local_marketplace');
  console.log('✅ Connected to MongoDB for seeding');

  if (process.argv.includes('--destroy')) {
    await wipeDatabase();
    process.exit(0);
  }

  await wipeDatabase();

  // ---------- Admin ----------
  const admin = await User.create({
    name: 'Platform Admin',
    email: process.env.ADMIN_EMAIL || 'admin@localmarket.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
    isApproved: true,
  });
  console.log('👑 Admin created:', admin.email);

  // ---------- Categories ----------
// ---------- Categories ----------
const categories = await Category.insertMany(
  CATEGORY_NAMES.map((name) => ({
    name,
    slug: slugify(name, {
      lower: true,
      strict: true,
    }),
    description: `Discover the best local ${name.toLowerCase()}`,
    image: faker.helpers.arrayElement(SAMPLE_IMAGES),
    isActive: true,
  }))
);

console.log(`📂 ${categories.length} categories created`);

  // ---------- Sellers ----------
  console.log('🧑‍🌾 Creating 50 sellers...');
  const sellers = [];
  for (let i = 0; i < 50; i++) {
    const businessName = faker.company.name();
    // eslint-disable-next-line no-await-in-loop
    const seller = await User.create({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase() + i, // ensure uniqueness
      password: 'Seller@123',
      role: 'seller',
      phone: faker.phone.number(),
      businessName,
      businessDescription: faker.company.catchPhrase(),
      businessLogo: faker.helpers.arrayElement(SAMPLE_IMAGES),
      isApproved: faker.datatype.boolean(0.85),
      addresses: [
        {
          label: 'Shop',
          fullName: businessName,
          phone: faker.phone.number(),
          line1: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state(),
          postalCode: faker.location.zipCode(),
          isDefault: true,
        },
      ],
    });
    sellers.push(seller);
  }
  console.log(`✅ ${sellers.length} sellers created`);

  // ---------- Buyers ----------
  console.log('🧑‍🤝‍🧑 Creating 80 buyers...');
  const buyers = [];
  for (let i = 0; i < 80; i++) {
    // eslint-disable-next-line no-await-in-loop
    const buyer = await User.create({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase() + 'b' + i,
      password: 'Buyer@123',
      role: 'buyer',
      phone: faker.phone.number(),
      addresses: [
        {
          label: 'Home',
          fullName: faker.person.fullName(),
          phone: faker.phone.number(),
          line1: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state(),
          postalCode: faker.location.zipCode(),
          isDefault: true,
        },
      ],
    });
    buyers.push(buyer);
  }
  console.log(`✅ ${buyers.length} buyers created`);

  // Demo accounts with known credentials for easy login
  const demoSeller = await User.create({
    name: 'Demo Seller',
    email: 'seller@localmarket.com',
    password: 'Seller@123',
    role: 'seller',
    businessName: 'Green Valley Farms',
    businessDescription: 'Family-run organic farm bringing fresh produce straight to your door.',
    businessLogo: faker.helpers.arrayElement(SAMPLE_IMAGES),
    isApproved: true,
    addresses: [
      {
        label: 'Farm',
        fullName: 'Green Valley Farms',
        line1: '12 Orchard Lane',
        city: 'Thenali',
        state: 'Andhra Pradesh',
        postalCode: '522001',
        isDefault: true,
      },
    ],
  });
  sellers.push(demoSeller);

  const demoBuyer = await User.create({
    name: 'Demo Buyer',
    email: 'buyer@localmarket.com',
    password: 'Buyer@123',
    role: 'buyer',
    addresses: [
      {
        label: 'Home',
        fullName: 'Demo Buyer',
        line1: '45 MG Road',
        city: 'Thenali',
        state: 'Andhra Pradesh',
        postalCode: '522001',
        isDefault: true,
      },
    ],
  });
  buyers.push(demoBuyer);
  console.log('🔑 Demo accounts: admin@localmarket.com / Admin@12345 | seller@localmarket.com / Seller@123 | buyer@localmarket.com / Buyer@123');

  // ---------- Products ----------
  console.log('📦 Creating 500 products...');
  const products = [];
  const approvedSellers = sellers.filter((s) => s.isApproved);

  for (let i = 0; i < 500; i++) {
    const category = faker.helpers.arrayElement(categories);
    const seller = faker.helpers.arrayElement(approvedSellers);
    const price = Number(faker.commerce.price({ min: 50, max: 5000 }));
    const hasDiscount = faker.datatype.boolean(0.4);

    // eslint-disable-next-line no-await-in-loop
    const product = await Product.create({
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      category: category._id,
      seller: seller._id,
      images: randomImages(faker.number.int({ min: 2, max: 4 })),
      price,
      discountPrice: hasDiscount ? Math.round(price * faker.number.float({ min: 0.6, max: 0.9 })) : 0,
      stock: faker.number.int({ min: 0, max: 200 }),
      unit: faker.helpers.arrayElement(['piece', 'kg', 'dozen', 'litre', 'pack']),
      tags: faker.helpers.arrayElements(['organic', 'handmade', 'local', 'fresh', 'bestseller', 'new'], 2),
      location: faker.location.city(),
      numSold: faker.number.int({ min: 0, max: 500 }),
      views: faker.number.int({ min: 0, max: 2000 }),
    });

    const { dataUrl, journeyUrl } = await generateProductQRCode(product._id.toString());
    product.qrCode = dataUrl;
    product.journeyUrl = journeyUrl;
    await product.save();

    products.push(product);

    if (products.length % 100 === 0) log(`...${products.length} products created`);
  }
  console.log(`✅ ${products.length} products created`);

  // ---------- Product Journeys ----------
  console.log('🛤️  Creating product journeys for the first 150 products...');
  for (let i = 0; i < 150; i++) {
    const product = products[i];
    const steps = JOURNEY_STAGES.map((stage, idx) => ({
      stage,
      title: `${stage} completed`,
      description: faker.lorem.sentence(),
      images: randomImages(1),
      location: faker.location.city(),
      timestamp: faker.date.recent({ days: 10 - idx }),
      status: 'completed',
      order: idx,
    }));

    // eslint-disable-next-line no-await-in-loop
    await ProductJourney.create({
      product: product._id,
      seller: product.seller,
      steps,
      currentStage: 'Delivered',
      estimatedDelivery: faker.date.recent(),
    });
  }
  console.log('✅ Product journeys created');

  // ---------- Reviews ----------
  console.log('⭐ Creating 500 reviews...');
  let reviewCount = 0;
  const usedPairs = new Set();
  while (reviewCount < 500) {
    const product = faker.helpers.arrayElement(products);
    const buyer = faker.helpers.arrayElement(buyers);
    const pairKey = `${product._id}-${buyer._id}`;
    if (usedPairs.has(pairKey)) continue;
    usedPairs.add(pairKey);

    // eslint-disable-next-line no-await-in-loop
    await Review.create({
      product: product._id,
      user: buyer._id,
      name: buyer.name,
      rating: faker.number.int({ min: 3, max: 5 }),
      comment: faker.lorem.sentences(2),
      images: faker.datatype.boolean(0.2) ? randomImages(1) : [],
    });
    reviewCount += 1;
  }

  // Recalculate ratings
  const reviewedProductIds = [...new Set([...usedPairs].map((k) => k.split('-')[0]))];
  for (const pid of reviewedProductIds) {
    // eslint-disable-next-line no-await-in-loop
    const reviews = await Review.find({ product: pid });
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    // eslint-disable-next-line no-await-in-loop
    await Product.findByIdAndUpdate(pid, { rating: avg.toFixed(1), numReviews: reviews.length });
  }
  console.log(`✅ ${reviewCount} reviews created`);

  // ---------- Orders + Shipments ----------
  console.log('🧾 Creating 120 sample orders...');
  const STAGES = ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];
  for (let i = 0; i < 120; i++) {
    const buyer = faker.helpers.arrayElement(buyers);
    const orderProducts = faker.helpers.arrayElements(products, faker.number.int({ min: 1, max: 4 }));
    const items = orderProducts.map((p) => ({
      product: p._id,
      seller: p.seller,
      name: p.name,
      image: p.images[0],
      price: p.discountPrice > 0 ? p.discountPrice : p.price,
      quantity: faker.number.int({ min: 1, max: 3 }),
    }));
    const itemsPrice = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const shippingPrice = itemsPrice < 500 ? 49 : 0;
    const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;
    const status = faker.helpers.arrayElement(['Confirmed', 'Processing', 'Shipped', 'Out For Delivery', 'Delivered', 'Delivered', 'Delivered']);

    // eslint-disable-next-line no-await-in-loop
    const order = await Order.create({
      user: buyer._id,
      items,
      shippingAddress: buyer.addresses[0] || {
        fullName: buyer.name,
        line1: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        postalCode: faker.location.zipCode(),
      },
      paymentMethod: faker.helpers.arrayElement(['COD', 'CARD', 'UPI']),
      paymentStatus: status === 'Delivered' ? 'paid' : 'pending',
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      orderStatus: status,
      deliveredAt: status === 'Delivered' ? faker.date.recent({ days: 15 }) : undefined,
      createdAt: faker.date.recent({ days: 60 }),
    });

    const currentIdx = status === 'Delivered' ? 4 : faker.number.int({ min: 0, max: 3 });
    // eslint-disable-next-line no-await-in-loop
    await Shipment.create({
      order: order._id,
      currentStatus: STAGES[currentIdx],
      currentLocation: faker.location.city(),
      estimatedDelivery: faker.date.soon({ days: 5 }),
      steps: STAGES.map((stage, idx) => ({
        stage,
        status: idx < currentIdx ? 'completed' : idx === currentIdx ? 'completed' : 'pending',
        location: idx <= currentIdx ? faker.location.city() : '',
        timestamp: idx <= currentIdx ? faker.date.recent({ days: 10 - idx }) : undefined,
      })),
    });
  }
  console.log('✅ 120 orders + shipments created');

  // ---------- Coupons ----------
  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      discountType: 'percentage',
      discountValue: 10,
      minOrderValue: 200,
      maxDiscount: 150,
      expiresAt: faker.date.future({ years: 1 }),
      usageLimit: 1000,
    },
    {
      code: 'FLAT50',
      discountType: 'flat',
      discountValue: 50,
      minOrderValue: 300,
      expiresAt: faker.date.future({ years: 1 }),
      usageLimit: 500,
    },
    {
      code: 'LOCAL20',
      discountType: 'percentage',
      discountValue: 20,
      minOrderValue: 500,
      maxDiscount: 300,
      expiresAt: faker.date.future({ years: 1 }),
      usageLimit: 200,
    },
  ]);
  console.log('🎟️  3 coupons created (WELCOME10, FLAT50, LOCAL20)');

  console.log('\n🎉 Database seeding complete!\n');
  console.log('Summary:');
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Sellers:    ${sellers.length}`);
  console.log(`  Buyers:     ${buyers.length}`);
  console.log(`  Products:   ${products.length}`);
  console.log(`  Reviews:    ${reviewCount}`);
  console.log(`  Orders:     120`);

  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
