require("dotenv").config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import schemas
const User = require('./models/User');
const Tool = require('./models/Tool');

const seedData = async () => {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB!");

    // Clear existing
    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Tool.deleteMany({});

    // Create 2 Users
    console.log("Creating users...");
    const password = await bcrypt.hash("password123", 10);
    
    const owner1 = await User.create({
        name: "John Seller",
        email: "john@example.com",
        password,
        phone: "9876543210",
        location: "Mumbai, MH",
        isSeller: true,
        kycConfigured: true,
        trustScores: { sellerScore: 85, buyerScore: 90 },
        isEmailVerified: true
    });

    const buyer1 = await User.create({
        name: "Alice Buyer",
        email: "alice@example.com",
        password,
        phone: "8765432109",
        location: "Bandra, Mumbai",
        isSeller: false,
        kycConfigured: false,
        trustScores: { sellerScore: 0, buyerScore: 95 },
        isEmailVerified: true
    });

    // Create Tools for Seller 1
    console.log("Creating tools...");
    await Tool.create([
        {
            name: "Cordless Power Drill 18V",
            description: "A heavy duty 18V cordless power drill. Comes with 2 batteries and a charger. Perfect for home DIY projects and masonry.",
            pricePerDay: 250,
            deposit: 1000,
            category: "Power Tools",
            images: ["https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=800"],
            owner: owner1._id,
            location: "Andheri West, Mumbai",
            available: true,
            status: "Active"
        },
        {
            name: "Professional Pressure Washer",
            description: "High pressure washer 130 bar for car, patio or wall cleaning. Includes all nozzles and a 5m hose.",
            pricePerDay: 400,
            deposit: 1500,
            category: "Cleaning",
            images: ["https://images.unsplash.com/photo-1621533939626-4d0f62d169ac?auto=format&fit=crop&q=80&w=800"],
            owner: owner1._id,
            location: "Andheri East, Mumbai",
            available: true,
            status: "Active"
        },
        {
            name: "Aluminum Extension Ladder 12 Feet",
            description: "Lightweight and sturdy 12ft aluminum extension ladder. Rated for 150kg. Safety locks included.",
            pricePerDay: 150,
            deposit: 500,
            category: "Ladders",
            images: ["https://images.unsplash.com/photo-1622216891004-954f9d2aecee?auto=format&fit=crop&q=80&w=800"],
            owner: owner1._id,
            location: "Vile Parle, Mumbai",
            available: true,
            status: "Active"
        },
        {
            name: "Stihl Chainsaw MS 180",
            description: "Gas powered chainsaw with 16 inch bar. Fuel is not provided. Professional use recommended.",
            pricePerDay: 600,
            deposit: 3000,
            category: "Garden",
            images: ["https://images.unsplash.com/photo-1533720760447-068305c6fb73?auto=format&fit=crop&q=80&w=800"],
            owner: owner1._id,
            location: "Juhu, Mumbai",
            available: true,
            status: "Active"
        },
        {
            name: "Angle Grinder 4 inch",
            description: "Bosch angle grinder, works perfectly. Discs are not included.",
            pricePerDay: 180,
            deposit: 800,
            category: "Power Tools",
            images: ["https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=800"],
            owner: owner1._id,
            location: "Andheri West, Mumbai",
            available: true,
            status: "Active"
        }
    ]);

    console.log("Database seeded successfully!");
    console.log("Login Info:");
    console.log("Seller: john@example.com / password123");
    console.log("Buyer: alice@example.com / password123");
    process.exit(0);
};

seedData().catch(err => {
    console.error("Error seeding database:", err);
    process.exit(1);
});
