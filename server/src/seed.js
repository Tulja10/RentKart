require("dotenv").config({ path: __dirname + '/../.env' });
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import all models
const User = require('./models/User');
const Tool = require('./models/Tool');
const Rental = require('./models/Rental');
const Request = require('./models/Request');
const Review = require('./models/Review');
const Notification = require('./models/Notification');
const ChatMessage = require('./models/ChatMessage');
const Wishlist = require('./models/Wishlist');

const seedData = async () => {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB!");

    // Clear ALL existing data
    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Tool.deleteMany({});
    await Rental.deleteMany({});
    await Request.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});
    await ChatMessage.deleteMany({});
    await Wishlist.deleteMany({});
    console.log("All collections cleared!");

    // =====================================================
    //  USERS — 4 Sellers + 2 Buyers (matching frontend mockData)
    // =====================================================
    console.log("Creating users...");
    const password = "password123";

    const rahul = await User.create({
        name: "Rahul Sharma",
        email: "rahul@example.com",
        password,
        phone: "9876543210",
        location: "Vijay Nagar, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'verified',
            bankAccountLinked: true,
            totalEarnings: 5540,
        },
        trustScores: { sellerScore: 92, buyerScore: 85 },
        totalRentals: 34,
        completedRentals: 32,
        damageReports: 0,
    });

    const priya = await User.create({
        name: "Priya Patel",
        email: "priya@example.com",
        password,
        phone: "9876543211",
        location: "Bhanwarkunj, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'verified',
            bankAccountLinked: true,
            totalEarnings: 2180,
        },
        trustScores: { sellerScore: 78, buyerScore: 80 },
        totalRentals: 18,
        completedRentals: 16,
        damageReports: 1,
    });

    const amit = await User.create({
        name: "Amit Singh",
        email: "amit@example.com",
        password,
        phone: "9876543212",
        location: "Rau, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'pending',
            bankAccountLinked: false,
            totalEarnings: 920,
        },
        trustScores: { sellerScore: 55, buyerScore: 60 },
        totalRentals: 8,
        completedRentals: 6,
        damageReports: 2,
    });

    const sneha = await User.create({
        name: "Sneha Reddy",
        email: "sneha@example.com",
        password,
        phone: "9876543213",
        location: "MG Road, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'verified',
            bankAccountLinked: true,
            totalEarnings: 3750,
        },
        trustScores: { sellerScore: 88, buyerScore: 90 },
        totalRentals: 25,
        completedRentals: 24,
        damageReports: 0,
    });

    const vikram = await User.create({
        name: "Vikram Joshi",
        email: "vikram@example.com",
        password,
        phone: "8765432100",
        location: "Palasia, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'verified',
            bankAccountLinked: true,
            totalEarnings: 1200,
        },
        trustScores: { sellerScore: 70, buyerScore: 72 },
        totalRentals: 12,
        completedRentals: 11,
        damageReports: 1,
    });

    const ananya = await User.create({
        name: "Ananya Gupta",
        email: "ananya@example.com",
        password,
        phone: "8765432101",
        location: "Sudama Nagar, Indore",
        isSeller: true,
        emailVerified: true,
        phoneVerified: true,
        sellerProfile: {
            isRegistered: true,
            verificationStatus: 'pending',
            bankAccountLinked: false,
            totalEarnings: 300,
        },
        trustScores: { sellerScore: 40, buyerScore: 45 },
        totalRentals: 3,
        completedRentals: 2,
        damageReports: 1,
    });

    console.log("Users created! ✅");

    // =====================================================
    //  TOOLS — All 16 tools from frontend mockData
    // =====================================================
    console.log("Creating tools...");

    const toolsData = [
        {
            name: "Bosch Impact Drill",
            description: "Professional-grade impact drill perfect for concrete and masonry work. Comes with a set of drill bits.",
            pricePerDay: 150, deposit: 500, category: "Power Tools", subcategory: "Drill",
            images: [
                "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1586864387935-fc5fcd6b2d44?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1559056199-641a0ac8b8d5?w=600&h=400&fit=crop"
            ],
            owner: rahul._id, location: "Vijay Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8937, 22.7533] }, // ~4km from center
            available: true, status: "Active", views: 124, bookings: 8,
            usageGuide: "1. Insert the correct drill bit for your material.\n2. Set the torque level — high for concrete, medium for wood.\n3. Hold with both hands.\n4. Start at slow speed, then increase.\n5. Wear safety goggles and ear protection.\n6. After use, remove the bit and wipe down the chuck.",
        },
        {
            name: "6ft Aluminium Ladder",
            description: "Sturdy aluminium step ladder, great for painting and ceiling work.",
            pricePerDay: 80, deposit: 300, category: "Ladders", subcategory: "Step Ladder",
            images: [
                "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1632923057155-1709362a2f04?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1565934250335-2d0e2e53e4ef?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1552631881-3b63ba6b5d81?w=600&h=400&fit=crop"
            ],
            owner: priya._id, location: "Bhanwarkunj, Indore",
            coordinates: { type: "Point", coordinates: [75.8672, 22.6897] }, // ~3.5km from center
            available: true, status: "Active", views: 98, bookings: 6,
            usageGuide: "1. Open the ladder fully and lock spreader bars.\n2. Place on flat, stable ground.\n3. Never stand on top two steps.\n4. Maintain 3 points of contact.\n5. Max weight: 120 kg.",
        },
        {
            name: "Karcher Pressure Washer",
            description: "High-pressure washer for cleaning cars, driveways, and patios.",
            pricePerDay: 250, deposit: 1000, category: "Cleaning", subcategory: "Pressure Washer",
            images: ["https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop"],
            owner: amit._id, location: "Rau, Indore",
            coordinates: { type: "Point", coordinates: [75.8078, 22.6393] }, // ~12km (Matches user's request to have some far for filter testing)
            available: false, status: "Inactive", views: 120, bookings: 5,
        },
        {
            name: "Bosch Circular Saw",
            description: "Powerful circular saw for woodworking projects.",
            pricePerDay: 200, deposit: 800, category: "Power Tools", subcategory: "Saw",
            images: [
                "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=400&fit=crop"
            ],
            owner: sneha._id, location: "MG Road, Indore",
            coordinates: { type: "Point", coordinates: [75.8577, 22.7196] }, // CENTER (0km)
            available: true, status: "Active", views: 134, bookings: 9,
            usageGuide: "1. Clamp the workpiece securely.\n2. Set blade depth to 5mm more than material thickness.\n3. Wait for full blade speed before cutting.\n4. Follow the guide line.\n5. Always wear safety goggles and hearing protection.",
        },
        {
            name: "Stanley Toolkit (65 pcs)",
            description: "Complete hand tool kit with wrenches, screwdrivers, pliers and more.",
            pricePerDay: 100, deposit: 400, category: "Hand Tools", subcategory: "Toolkit",
            images: [
                "https://images.unsplash.com/photo-1581147036324-c17ac41f3e6a?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop",
                "https://images.unsplash.com/photo-1609408059192-e2f7e9c70a47?w=600&h=400&fit=crop"
            ],
            owner: rahul._id, location: "Vijay Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8937, 22.7533] },
            available: true, status: "Active", views: 87, bookings: 5,
        },
        {
            name: "Makita Angle Grinder",
            description: "Heavy-duty angle grinder for cutting and grinding metal.",
            pricePerDay: 180, deposit: 600, category: "Power Tools", subcategory: "Grinder",
            images: ["https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop"],
            owner: priya._id, location: "Khajrana, Indore",
            coordinates: { type: "Point", coordinates: [75.9015, 22.7305] }, // ~5km
            available: true, status: "Active", views: 78, bookings: 4,
            usageGuide: "1. Attach the correct disc.\n2. Ensure the guard is positioned.\n3. Hold with both hands.\n4. Let the disc reach full speed.\n5. ALWAYS wear face shield, gloves, and ear protection.",
        },
        {
            name: "Digital Multimeter",
            description: "Professional digital multimeter for electrical testing and diagnostics.",
            pricePerDay: 60, deposit: 200, category: "Electrical", subcategory: "Multimeter",
            images: ["https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=600&h=400&fit=crop"],
            owner: sneha._id, location: "Sudama Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8276, 22.7011] }, // ~3.5km 
            available: true, status: "Active", views: 68, bookings: 4,
        },
        {
            name: "Honda Lawn Mower",
            description: "Petrol-powered lawn mower for medium to large gardens.",
            pricePerDay: 300, deposit: 1500, category: "Garden", subcategory: "Lawn Mower",
            images: ["https://images.unsplash.com/photo-1590212151175-e31b2a227e6d?w=600&h=400&fit=crop"],
            owner: rahul._id, location: "Palasia, Indore",
            coordinates: { type: "Point", coordinates: [75.8839, 22.7244] }, // ~3km
            available: true, status: "Active", views: 156, bookings: 4,
        },
        {
            name: "Paint Spray Gun",
            description: "HVLP spray gun for smooth, even paint application on walls and furniture.",
            pricePerDay: 120, deposit: 400, category: "Painting", subcategory: "Spray Gun",
            images: ["https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=600&h=400&fit=crop"],
            owner: amit._id, location: "Nanda Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8752, 22.7481] }, // ~4km
            available: true, status: "Active", views: 92, bookings: 4,
        },
        {
            name: "Heavy Duty Pipe Wrench",
            description: "24-inch pipe wrench for plumbing work and heavy-duty applications.",
            pricePerDay: 50, deposit: 150, category: "Plumbing", subcategory: "Pipe Wrench",
            images: ["https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&h=400&fit=crop"],
            owner: priya._id, location: "Geeta Bhawan, Indore",
            coordinates: { type: "Point", coordinates: [75.8784, 22.7150] }, // ~2km
            available: true, status: "Active", views: 45, bookings: 2,
        },
        {
            name: "Extension Ladder 12ft",
            description: "Extendable aluminium ladder, ideal for outdoor and rooftop work.",
            pricePerDay: 120, deposit: 500, category: "Ladders", subcategory: "Extension Ladder",
            images: ["https://images.unsplash.com/photo-1632923057155-1709362a2f04?w=600&h=400&fit=crop"],
            owner: sneha._id, location: "Lokmanya Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8450, 22.7050] }, // ~2.5km
            available: true, status: "Active", views: 105, bookings: 5,
        },
        {
            name: "Steam Cleaner Pro",
            description: "Multi-surface steam cleaner for deep cleaning floors, carpets and upholstery.",
            pricePerDay: 180, deposit: 600, category: "Cleaning", subcategory: "Steam Cleaner",
            images: ["https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&h=400&fit=crop"],
            owner: rahul._id, location: "Vijay Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8937, 22.7533] },
            available: true, status: "Active", views: 112, bookings: 7,
        },
        {
            name: "Orbital Sander",
            description: "Random orbital sander for smooth finishing on wood surfaces.",
            pricePerDay: 100, deposit: 350, category: "Power Tools", subcategory: "Sander",
            images: ["https://images.unsplash.com/photo-1590479773265-7464e5d48118?w=600&h=400&fit=crop"],
            owner: amit._id, location: "Rajwada, Indore",
            coordinates: { type: "Point", coordinates: [75.8550, 22.7180] }, // ~0.5km
            available: false, status: "Active", views: 71, bookings: 2,
        },
        {
            name: "Hedge Trimmer Electric",
            description: "Electric hedge trimmer for shaping hedges and shrubs.",
            pricePerDay: 140, deposit: 450, category: "Garden", subcategory: "Hedge Trimmer",
            images: ["https://images.unsplash.com/photo-1592419044706-39796d40f98c?w=600&h=400&fit=crop"],
            owner: priya._id, location: "Tejaji Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8850, 22.6650] }, // ~7km
            available: true, status: "Active", views: 56, bookings: 3,
        },
        {
            name: "Soldering Iron Kit",
            description: "60W adjustable temperature soldering iron with accessories.",
            pricePerDay: 40, deposit: 150, category: "Electrical", subcategory: "Soldering Iron",
            images: ["https://images.unsplash.com/photo-1588599376442-6c4c1fc8a514?w=600&h=400&fit=crop"],
            owner: sneha._id, location: "Yeshwant Niwas, Indore",
            coordinates: { type: "Point", coordinates: [75.8710, 22.7230] }, // ~1.5km
            available: true, status: "Active", views: 42, bookings: 1,
        },
        {
            name: "Paint Roller Set Pro",
            description: "Professional paint roller set with extension pole and multiple sleeves.",
            pricePerDay: 60, deposit: 200, category: "Painting", subcategory: "Roller Set",
            images: ["https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&h=400&fit=crop"],
            owner: rahul._id, location: "Vijay Nagar, Indore",
            coordinates: { type: "Point", coordinates: [75.8937, 22.7533] },
            available: true, status: "Active", views: 65, bookings: 3,
        },
    ];

    const tools = await Tool.create(toolsData);
    console.log(`Tools created: ${tools.length} ✅`);

    // Helper: get tool by name
    const tool = (name) => tools.find(t => t.name === name);

    // =====================================================
    //  RENTALS — Active + Past rentals (matching frontend)
    // =====================================================
    console.log("Creating rentals...");

    const rentals = await Rental.create([
        // Active: Vikram rented Bosch Impact Drill from Rahul (BORROWED)
        {
            tool: tool("Bosch Impact Drill")._id,
            buyer: vikram._id,
            seller: rahul._id,
            status: "BORROWED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-10"),
            endDate: new Date("2026-04-14"),
            totalPrice: 600,
            depositAmount: 500,
            handoverConfirmed: true,
            approvedAt: new Date("2026-04-09"),
            inspectionStartedAt: new Date("2026-04-10T09:00:00"),
            borrowedAt: new Date("2026-04-10T10:00:00"),
        },
        // Active: Ananya requested Stanley Toolkit from Rahul (REQUESTED)
        {
            tool: tool("Stanley Toolkit (65 pcs)")._id,
            buyer: ananya._id,
            seller: rahul._id,
            status: "REQUESTED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-15"),
            endDate: new Date("2026-04-17"),
            totalPrice: 200,
            depositAmount: 400,
        },
        // Active: Vikram's Circular Saw rental APPROVED (from Sneha)
        {
            tool: tool("Bosch Circular Saw")._id,
            buyer: vikram._id,
            seller: sneha._id,
            status: "APPROVED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-20"),
            endDate: new Date("2026-04-23"),
            totalPrice: 600,
            depositAmount: 800,
            approvedAt: new Date("2026-04-18"),
        },
        // Active: Vikram rented Pressure Washer from Amit — RETURNED, awaiting seller confirm
        {
            tool: tool("Karcher Pressure Washer")._id,
            buyer: vikram._id,
            seller: amit._id,
            status: "RETURNED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-01"),
            endDate: new Date("2026-04-03"),
            totalPrice: 500,
            depositAmount: 1000,
            handoverConfirmed: true,
            approvedAt: new Date("2026-03-31"),
            borrowedAt: new Date("2026-04-01"),
            returnedAt: new Date("2026-04-03"),
        },
        // Past: Vikram rented 6ft Ladder from Priya — COMPLETED
        {
            tool: tool("6ft Aluminium Ladder")._id,
            buyer: vikram._id,
            seller: priya._id,
            status: "COMPLETED",
            depositStatus: "RELEASED",
            startDate: new Date("2026-04-01"),
            endDate: new Date("2026-04-03"),
            totalPrice: 160,
            depositAmount: 300,
            handoverConfirmed: true,
            approvedAt: new Date("2026-03-31"),
            borrowedAt: new Date("2026-04-01"),
            returnedAt: new Date("2026-04-03"),
            completedAt: new Date("2026-04-03T16:00:00"),
        },
        // Past: Vikram rented Digital Multimeter from Sneha — COMPLETED
        {
            tool: tool("Digital Multimeter")._id,
            buyer: vikram._id,
            seller: sneha._id,
            status: "COMPLETED",
            depositStatus: "RELEASED",
            startDate: new Date("2026-03-28"),
            endDate: new Date("2026-03-30"),
            totalPrice: 120,
            depositAmount: 200,
            handoverConfirmed: true,
            approvedAt: new Date("2026-03-27"),
            borrowedAt: new Date("2026-03-28"),
            returnedAt: new Date("2026-03-30"),
            completedAt: new Date("2026-03-30T14:00:00"),
        },
        // Past: Ananya rented Pipe Wrench from Priya — COMPLETED
        {
            tool: tool("Heavy Duty Pipe Wrench")._id,
            buyer: ananya._id,
            seller: priya._id,
            status: "COMPLETED",
            depositStatus: "RELEASED",
            startDate: new Date("2026-03-20"),
            endDate: new Date("2026-03-22"),
            totalPrice: 100,
            depositAmount: 150,
            handoverConfirmed: true,
            approvedAt: new Date("2026-03-19"),
            borrowedAt: new Date("2026-03-20"),
            returnedAt: new Date("2026-03-22"),
            completedAt: new Date("2026-03-22T17:00:00"),
        },
        // Past: Vikram rented Pressure Washer from Amit — COMPLETED
        {
            tool: tool("Karcher Pressure Washer")._id,
            buyer: vikram._id,
            seller: amit._id,
            status: "COMPLETED",
            depositStatus: "RELEASED",
            startDate: new Date("2026-03-10"),
            endDate: new Date("2026-03-13"),
            totalPrice: 750,
            depositAmount: 1000,
            handoverConfirmed: true,
            approvedAt: new Date("2026-03-09"),
            borrowedAt: new Date("2026-03-10"),
            returnedAt: new Date("2026-03-13"),
            completedAt: new Date("2026-03-13T15:00:00"),
        },
        // Past: Ananya rented Honda Lawn Mower from Rahul — COMPLETED
        {
            tool: tool("Honda Lawn Mower")._id,
            buyer: ananya._id,
            seller: rahul._id,
            status: "COMPLETED",
            depositStatus: "RELEASED",
            startDate: new Date("2026-02-28"),
            endDate: new Date("2026-03-03"),
            totalPrice: 1200,
            depositAmount: 1500,
            handoverConfirmed: true,
            approvedAt: new Date("2026-02-27"),
            borrowedAt: new Date("2026-02-28"),
            returnedAt: new Date("2026-03-03"),
            completedAt: new Date("2026-03-03T18:00:00"),
        },
        // Seller-side rental: Vikram rented Pressure Washer from Amit — APPROVED
        {
            tool: tool("Karcher Pressure Washer")._id,
            buyer: vikram._id,
            seller: amit._id,
            status: "APPROVED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-12"),
            endDate: new Date("2026-04-15"),
            totalPrice: 750,
            depositAmount: 1000,
            approvedAt: new Date("2026-04-11"),
        },
        // Seller-side rental: Ananya rented Angle Grinder from Priya — REQUESTED
        {
            tool: tool("Makita Angle Grinder")._id,
            buyer: ananya._id,
            seller: priya._id,
            status: "REQUESTED",
            depositStatus: "LOCKED",
            startDate: new Date("2026-04-16"),
            endDate: new Date("2026-04-18"),
            totalPrice: 360,
            depositAmount: 600,
        },
    ]);
    console.log(`Rentals created: ${rentals.length} ✅`);

    // =====================================================
    //  REQUESTS — Pending + Accepted requests
    // =====================================================
    console.log("Creating requests...");

    const requestDocs = await Request.create([
        {
            tool: tool("Bosch Impact Drill")._id,
            buyer: vikram._id,
            seller: rahul._id,
            proposedPrice: 120,
            startDate: new Date("2026-04-20"),
            endDate: new Date("2026-04-22"),
            message: "Would you accept ₹120/day? I have a small home repair project.",
            status: "PENDING",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h from now
        },
        {
            tool: tool("6ft Aluminium Ladder")._id,
            buyer: vikram._id,
            seller: priya._id,
            proposedPrice: 150,
            startDate: new Date("2026-04-25"),
            endDate: new Date("2026-04-26"),
            message: "Perfect timing for my painting project!",
            status: "ACCEPTED",
            expiresAt: new Date("2026-04-18T14:00:00"),
        },
        {
            tool: tool("Steam Cleaner Pro")._id,
            buyer: ananya._id,
            seller: rahul._id,
            proposedPrice: 160,
            startDate: new Date("2026-04-22"),
            endDate: new Date("2026-04-24"),
            message: "Need it for deep cleaning before a house party. Can you do ₹160/day?",
            status: "PENDING",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
        {
            tool: tool("Honda Lawn Mower")._id,
            buyer: ananya._id,
            seller: rahul._id,
            proposedPrice: 280,
            startDate: new Date("2026-04-28"),
            endDate: new Date("2026-04-30"),
            message: "My garden is overgrown. Can I get it for ₹280/day? I'll return it clean.",
            status: "PENDING",
            expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
        },
        {
            tool: tool("Bosch Circular Saw")._id,
            buyer: vikram._id,
            seller: sneha._id,
            proposedPrice: 180,
            startDate: new Date("2026-04-27"),
            endDate: new Date("2026-04-29"),
            message: "Working on a furniture project. Would ₹180/day work?",
            status: "PENDING",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
    ]);
    console.log(`Requests created: ${requestDocs.length} ✅`);

    // =====================================================
    //  REVIEWS — Product + Rental reviews
    // =====================================================
    console.log("Creating reviews...");

    const reviews = await Review.create([
        // Product reviews for Bosch Impact Drill
        {
            tool: tool("Bosch Impact Drill")._id,
            reviewer: vikram._id,
            reviewee: rahul._id,
            rating: 5,
            comment: "Excellent drill! Very powerful and durable. Perfect for my construction work.",
            type: "product",
        },
        {
            tool: tool("Bosch Impact Drill")._id,
            reviewer: ananya._id,
            reviewee: rahul._id,
            rating: 4,
            comment: "Great tool, works smoothly. The speed control is very helpful.",
            type: "product",
        },
        // Product reviews for 6ft Ladder
        {
            tool: tool("6ft Aluminium Ladder")._id,
            reviewer: vikram._id,
            reviewee: priya._id,
            rating: 5,
            comment: "Very sturdy and reliable. Best ladder I've rented!",
            type: "product",
        },
        {
            tool: tool("6ft Aluminium Ladder")._id,
            reviewer: ananya._id,
            reviewee: priya._id,
            rating: 5,
            comment: "Perfect for my painting project. Very stable and lightweight.",
            type: "product",
        },
        // Product reviews for Circular Saw
        {
            tool: tool("Bosch Circular Saw")._id,
            reviewer: vikram._id,
            reviewee: sneha._id,
            rating: 5,
            comment: "Amazing saw! Cuts through wood like butter. Very precise.",
            type: "product",
        },
        {
            tool: tool("Bosch Circular Saw")._id,
            reviewer: ananya._id,
            reviewee: sneha._id,
            rating: 4,
            comment: "Great tool for woodworking. Motor is quite powerful.",
            type: "product",
        },
        // Product reviews for Stanley Toolkit
        {
            tool: tool("Stanley Toolkit (65 pcs)")._id,
            reviewer: vikram._id,
            reviewee: rahul._id,
            rating: 5,
            comment: "Excellent toolkit! All tools are high quality and well-organized.",
            type: "product",
        },
        {
            tool: tool("Stanley Toolkit (65 pcs)")._id,
            reviewer: ananya._id,
            reviewee: rahul._id,
            rating: 4,
            comment: "Very comprehensive set. Perfect for home repairs.",
            type: "product",
        },
        // Rental reviews (linked to completed rentals)
        {
            rental: rentals[4]._id, // Vikram's ladder rental
            tool: tool("6ft Aluminium Ladder")._id,
            reviewer: vikram._id,
            reviewee: priya._id,
            rating: 5,
            comment: "Great ladder! Very sturdy and well-maintained. Priya was very helpful. Will rent again!",
            type: "rental",
        },
        {
            rental: rentals[5]._id, // Vikram's multimeter rental
            tool: tool("Digital Multimeter")._id,
            reviewer: vikram._id,
            reviewee: sneha._id,
            rating: 4,
            comment: "Good multimeter. Works perfectly. A bit compact but does the job.",
            type: "rental",
        },
        {
            rental: rentals[6]._id, // Ananya's pipe wrench rental
            tool: tool("Heavy Duty Pipe Wrench")._id,
            reviewer: ananya._id,
            reviewee: priya._id,
            rating: 5,
            comment: "Excellent pipe wrench! Heavy duty and in perfect condition. Priya's service was top notch.",
            type: "rental",
        },
        {
            rental: rentals[7]._id, // Vikram's pressure washer
            tool: tool("Karcher Pressure Washer")._id,
            reviewer: vikram._id,
            reviewee: amit._id,
            rating: 4,
            comment: "Pressure washer works great. Only minor issue with the nozzle adjustment.",
            type: "rental",
        },
        {
            rental: rentals[8]._id, // Ananya's lawn mower
            tool: tool("Honda Lawn Mower")._id,
            reviewer: ananya._id,
            reviewee: rahul._id,
            rating: 5,
            comment: "Amazing lawn mower! Made my garden look perfect. Rahul was very responsive and the tool was in excellent condition.",
            type: "rental",
        },
    ]);
    console.log(`Reviews created: ${reviews.length} ✅`);

    // =====================================================
    //  CHAT MESSAGES — For active rentals
    // =====================================================
    console.log("Creating chat messages...");

    const chatMessages = await ChatMessage.create([
        // Chat for rental r1 (Bosch Drill — Vikram <-> Rahul)
        {
            rental: rentals[0]._id,
            sender: rahul._id,
            text: "Hi! Your request is approved. You can pick up the drill tomorrow.",
        },
        {
            rental: rentals[0]._id,
            sender: vikram._id,
            text: "Great! I'll come by around 11 AM.",
        },
        {
            rental: rentals[0]._id,
            sender: rahul._id,
            text: "Perfect, see you then!",
        },
        // Chat for rental r10 (Pressure Washer — Vikram <-> Amit)
        {
            rental: rentals[9]._id,
            sender: vikram._id,
            text: "Hey, can I pick it up at 3 PM?",
        },
        {
            rental: rentals[9]._id,
            sender: amit._id,
            text: "Sure, 3 PM works fine.",
        },
    ]);
    console.log(`Chat messages created: ${chatMessages.length} ✅`);

    // =====================================================
    //  WISHLIST — Vikram's wishlist
    // =====================================================
    console.log("Creating wishlist items...");

    const wishlistDocs = await Wishlist.create([
        { user: vikram._id, tool: tool("Bosch Impact Drill")._id },
        { user: vikram._id, tool: tool("Stanley Toolkit (65 pcs)")._id },
        { user: vikram._id, tool: tool("Honda Lawn Mower")._id },
        { user: ananya._id, tool: tool("Bosch Circular Saw")._id },
        { user: ananya._id, tool: tool("Steam Cleaner Pro")._id },
    ]);
    console.log(`Wishlist items created: ${wishlistDocs.length} ✅`);

    // =====================================================
    //  NOTIFICATIONS
    // =====================================================
    console.log("Creating notifications...");

    const notifications = await Notification.create([
        // For Rahul (seller)
        {
            user: rahul._id,
            type: "REQUEST_RECEIVED",
            title: "New Rental Request",
            message: "Vikram Joshi wants to rent your Bosch Impact Drill for ₹120/day",
            relatedId: requestDocs[0]._id,
            relatedModel: "Request",
            read: false,
        },
        {
            user: rahul._id,
            type: "REQUEST_RECEIVED",
            title: "New Rental Request",
            message: "Ananya Gupta wants to rent your Steam Cleaner Pro for ₹160/day",
            relatedId: requestDocs[2]._id,
            relatedModel: "Request",
            read: false,
        },
        {
            user: rahul._id,
            type: "REQUEST_RECEIVED",
            title: "New Rental Request",
            message: "Ananya Gupta wants to rent your Honda Lawn Mower for ₹280/day",
            relatedId: requestDocs[3]._id,
            relatedModel: "Request",
            read: false,
        },
        {
            user: rahul._id,
            type: "RENTAL_COMPLETED",
            title: "Rental Completed",
            message: "Ananya's rental of Honda Lawn Mower has been completed. ₹1,200 earned!",
            relatedId: rentals[8]._id,
            relatedModel: "Rental",
            read: true,
        },
        // For Sneha (seller)
        {
            user: sneha._id,
            type: "REQUEST_RECEIVED",
            title: "New Rental Request",
            message: "Vikram Joshi wants to rent your Bosch Circular Saw for ₹180/day",
            relatedId: requestDocs[4]._id,
            relatedModel: "Request",
            read: false,
        },
        {
            user: sneha._id,
            type: "RENTAL_COMPLETED",
            title: "Rental Completed",
            message: "Vikram's rental of Digital Multimeter has been completed. Deposit released.",
            relatedId: rentals[5]._id,
            relatedModel: "Rental",
            read: true,
        },
        // For Priya (seller)
        {
            user: priya._id,
            type: "RENTAL_COMPLETED",
            title: "Rental Completed",
            message: "Vikram's rental of 6ft Aluminium Ladder has been completed. Deposit released.",
            relatedId: rentals[4]._id,
            relatedModel: "Rental",
            read: true,
        },
        {
            user: priya._id,
            type: "RENTAL_REQUESTED",
            title: "New Rental Requested",
            message: "Ananya Gupta has requested to rent your Makita Angle Grinder.",
            relatedId: rentals[10]._id,
            relatedModel: "Rental",
            read: false,
        },
        // For Vikram (buyer)
        {
            user: vikram._id,
            type: "RENTAL_APPROVED",
            title: "Rental Approved!",
            message: "Rahul Sharma approved your rental of Bosch Impact Drill. Pick it up soon!",
            relatedId: rentals[0]._id,
            relatedModel: "Rental",
            read: true,
        },
        {
            user: vikram._id,
            type: "RENTAL_APPROVED",
            title: "Rental Approved!",
            message: "Sneha Reddy approved your rental of Bosch Circular Saw.",
            relatedId: rentals[2]._id,
            relatedModel: "Rental",
            read: false,
        },
        {
            user: vikram._id,
            type: "REQUEST_ACCEPTED",
            title: "Request Accepted",
            message: "Priya Patel accepted your request for 6ft Aluminium Ladder at ₹150/day!",
            relatedId: requestDocs[1]._id,
            relatedModel: "Request",
            read: false,
        },
        {
            user: vikram._id,
            type: "RETURN_REMINDER",
            title: "Return Reminder",
            message: "Your rental of Bosch Impact Drill is due for return on April 14.",
            relatedId: rentals[0]._id,
            relatedModel: "Rental",
            read: false,
        },
        // For Ananya (buyer)
        {
            user: ananya._id,
            type: "RENTAL_COMPLETED",
            title: "Rental Completed",
            message: "Your rental of Honda Lawn Mower is completed. Your ₹1,500 deposit has been released.",
            relatedId: rentals[8]._id,
            relatedModel: "Rental",
            read: true,
        },
        // For Amit (seller)
        {
            user: amit._id,
            type: "RENTAL_RETURNED",
            title: "Tool Returned",
            message: "Vikram Joshi has returned your Karcher Pressure Washer. Please inspect and confirm.",
            relatedId: rentals[3]._id,
            relatedModel: "Rental",
            read: false,
        },
    ]);
    console.log(`Notifications created: ${notifications.length} ✅`);

    // =====================================================
    //  SUMMARY
    // =====================================================
    console.log("\n" + "=".repeat(60));
    console.log("  DATABASE SEEDED SUCCESSFULLY! 🚀");
    console.log("=".repeat(60));
    console.log("\n📋 Summary:");
    console.log(`   Users:         6 (4 sellers + 2 buyers)`);
    console.log(`   Tools:         ${tools.length}`);
    console.log(`   Rentals:       ${rentals.length}`);
    console.log(`   Requests:      ${requestDocs.length}`);
    console.log(`   Reviews:       ${reviews.length}`);
    console.log(`   Chat Messages: ${chatMessages.length}`);
    console.log(`   Wishlist:      ${wishlistDocs.length}`);
    console.log(`   Notifications: ${notifications.length}`);
    
    console.log("\n🔐 LOGIN CREDENTIALS (all passwords: password123):");
    console.log("─".repeat(50));
    console.log("  SELLERS:");
    console.log("   • rahul@example.com   — Rahul Sharma  (Trust: 92)");
    console.log("   • priya@example.com   — Priya Patel   (Trust: 78)");
    console.log("   • amit@example.com    — Amit Singh    (Trust: 55)");
    console.log("   • sneha@example.com   — Sneha Reddy   (Trust: 88)");
    console.log("  BUYERS:");
    console.log("   • vikram@example.com  — Vikram Joshi  (Trust: 72)");
    console.log("   • ananya@example.com  — Ananya Gupta  (Trust: 45)");
    console.log("─".repeat(50));

    console.log("\n🧪 TEST WORKFLOW:");
    console.log("  1. Login as vikram@example.com (buyer) → Browse tools → Request rental");
    console.log("  2. Login as rahul@example.com (seller) → Check Requests → Accept/Reject");
    console.log("  3. Seller dashboard shows active rentals, pending requests, analytics");
    console.log("  4. Amit has a RETURNED rental — login as amit@example.com to Confirm/Report Damage");
    console.log("  5. Rahul has 3 PENDING requests to review");
    console.log("");

    process.exit(0);
};

seedData().catch(err => {
    console.error("Error seeding database:", err);
    process.exit(1);
});
