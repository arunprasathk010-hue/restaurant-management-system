import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Food from '../models/Food.js';
import Coupon from '../models/Coupon.js';
import connectDB from '../config/db.js';
import menuData from '../../frontend/src/data/menuData.js';

dotenv.config();

// Sample Food Items
const sampleFoods = [
  {
    name: "Futuristic Truffle Burger",
    description: "Angus beef patty with shaved black truffles, smoked provolone, and gold-dust aioli on a brioche bun.",
    price: 499,
    category: "Burgers",
    preparationTime: 12,
    isVeg: false,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Neumorphic Avocadotoast",
    description: "Hass avocado mousse, organic microgreens, heirloom cherry tomatoes, and poached egg on sourdough bread.",
    price: 349,
    category: "Starters",
    preparationTime: 8,
    isVeg: true,
    image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Quantum Pepperoni Pizza",
    description: "Sourdough base with double-cured pepperoni, buffalo mozzarella, and fresh basil, drizzled with hot honey.",
    price: 599,
    category: "Pizzas",
    preparationTime: 15,
    isVeg: false,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Cyber Garden Salad",
    description: "Edible flowers, mixed greens, hydroponic cucumbers, quinoa, and a tangy citrus-yuzu vinaigrette.",
    price: 299,
    category: "Salads",
    preparationTime: 6,
    isVeg: true,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Holographic Matcha Tiramisu",
    description: "Layered sponge cake soaked in premium ceremonial matcha, whipped mascarpone cream, and white chocolate shavings.",
    price: 249,
    category: "Desserts",
    preparationTime: 10,
    isVeg: true,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600"
  },
  {
    name: "Neon Citrus Mocktail",
    description: "Blood orange extract, sparkling water, infused rosemary syrup, and an electric sugar rim.",
    price: 199,
    category: "Beverages",
    preparationTime: 5,
    isVeg: true,
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&q=80&w=600"
  }
];

// Sample Users for each Role
const sampleUsers = [
  {
    name: "Admin User",
    email: "admin@royalgrove.com",
    password: "password123",
    role: "admin",
    phone: "9876543210"
  },
  {
    name: "Kitchen Head",
    email: "kitchen@royalgrove.com",
    password: "password123",
    role: "kitchen",
    phone: "9876543211"
  },
  {
    name: "Cashier Terminal",
    email: "cashier@royalgrove.com",
    password: "password123",
    role: "cashier",
    phone: "9876543212"
  },
  {
    name: "Delivery Rider",
    email: "delivery@royalgrove.com",
    password: "password123",
    role: "delivery",
    phone: "9876543213"
  },
  {
    name: "Premium Customer",
    email: "customer@royalgrove.com",
    password: "password123",
    role: "customer",
    phone: "9876543214",
    loyaltyPoints: 120
  }
];

// Sample Coupons
const sampleCoupons = [
  {
    code: "WELCOME50",
    discountType: "fixed",
    discountValue: 50,
    minPurchase: 200,
    expiryDate: new Date("2027-12-31"),
    active: true
  },
  {
    code: "FUTURE20",
    discountType: "percentage",
    discountValue: 20,
    minPurchase: 400,
    expiryDate: new Date("2027-12-31"),
    active: true
  }
];

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Food.deleteMany();
    await Coupon.deleteMany();
    
    console.log('Existing DB content cleared.');

    // Seed data
    await User.create(sampleUsers);
    console.log('Sample users seeded.');

    await Food.create(menuData);
    console.log('Full menu seeded from menuData.');

    await Coupon.create(sampleCoupons);
    console.log('Sample coupons seeded.');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();
