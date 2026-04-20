export interface ProductReview {
  id: string;
  toolId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  deposit: number;
  category: string;
  subcategory?: string;
  images: string[];
  owner: ToolOwner;
  distance: number;
  available: boolean;
  location: string;
  usageGuide?: string;
  unavailableDates?: string[];
  productReviews?: ProductReview[];
}

export interface ToolOwner {
  id: string;
  name: string;
  avatar: string;
  trustScore: number;
  verified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
  isSeller: boolean;
  totalRentals?: number;
  completedRentals?: number;
  damageReports?: number;
  memberSince?: string;
}

export type RentalStatus = "REQUESTED" | "APPROVED" | "INSPECTION" | "BORROWED" | "RETURNED" | "COMPLETED" | "DAMAGED" | "DISPUTED" | "REJECTED" | "CANCELLED";
export type DepositStatus = "LOCKED" | "DEDUCTED" | "RELEASED";
export type VerificationStatus = "NOT_VERIFIED" | "SUBMITTED" | "VERIFIED";
export type DamageLevel = "NONE" | "MINOR" | "MAJOR";
export type TrustLevel = "basic" | "verified" | "trusted";
export type OfferStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "CONFIRMED";
export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED";
export type TransactionStatus = "PENDING" | "PAID" | "FAILED";
export type ConditionStatus = "GOOD" | "DAMAGED";

export interface ConditionRecord {
  status: ConditionStatus;
  damageLevel?: DamageLevel;
  description?: string;
  images: string[]; // base64 or file URLs
  timestamp: string;
  recordedBy: string; // user id who recorded this condition
  recordedByName: string;
}

export interface DepositDeduction {
  percentage: number;
  reason?: string;
  recordedAt: string;
  recordedBy: string; // owner id
}

export interface RentalRating {
  id: string;
  rentalId: string;
  rating: number; // 1-5 stars
  comment: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Rental {
  id: string;
  _id?: string; // For MongoDB compatibility
  tool: Tool;
  status: RentalStatus;
  depositStatus: DepositStatus;
  startDate: string;
  endDate: string;
  totalPrice: number;
  amountDeposited?: number;
  borrower?: ToolOwner;
  chatMessages?: ChatMessage[];
  // Condition verification fields
  pickupCondition?: ConditionRecord;
  pickupConditionPending?: boolean; // true if buyer hasn't verified pickup condition yet
  returnCondition?: ConditionRecord;
  returnConditionPending?: boolean; // true if owner hasn't verified return condition yet
  depositDeduction?: DepositDeduction;
  depositRefundAmount?: number; // calculated amount to be refunded after deductions
  completedAt?: string;
  returnedAt?: string;
}

// Helper function to compare conditions and detect new damage
export const compareConditions = (pickupCondition?: ConditionRecord, returnCondition?: ConditionRecord) => {
  if (!pickupCondition || !returnCondition) {
    return { newDamageDetected: false, damageAnalysis: "" };
  }

  const pickupGood = pickupCondition.status === "GOOD";
  const returnGood = returnCondition.status === "GOOD";
  const pickupLevel = pickupCondition.damageLevel || "NONE";
  const returnLevel = returnCondition.damageLevel || "NONE";

  let newDamageDetected = false;
  let damageAnalysis = "";

  if (pickupGood && !returnGood) {
    newDamageDetected = true;
    damageAnalysis = `Item was in good condition at pickup but has ${returnLevel.toLowerCase()} damage at return.`;
  } else if (!pickupGood && !returnGood) {
    if (returnLevel === "MAJOR" && pickupLevel !== "MAJOR") {
      newDamageDetected = true;
      damageAnalysis = `Damage severity increased from ${pickupLevel.toLowerCase()} to ${returnLevel.toLowerCase()}.`;
    } else if (returnLevel === "MINOR" && pickupLevel === "NONE") {
      newDamageDetected = true;
      damageAnalysis = `Item had pre-existing damage at pickup (${pickupLevel.toLowerCase()}) and additional ${returnLevel.toLowerCase()} damage found at return.`;
    }
  }

  return { newDamageDetected, damageAnalysis };
};

export interface NegotiatedOffer {
  id: string;
  toolId: string;
  customerId: string;
  ownerId: string;
  proposedPrice: number;
  originalPrice: number;
  status: OfferStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  expiresAt: string;
  confirmedAt?: string;
}

export interface Request {
  id: string;
  toolId: string;
  buyerId: string;
  sellerId: string;
  proposedPrice: number;
  startDate: string;
  endDate: string;
  message?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface DemoRequest {
  id: string;
  toolId: string;
  buyerId: string;
  sellerId: string;
  message?: string;
  status: RequestStatus;
  createdAt: string;
  expiresAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  toolId: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  sellerId: string;
  toolId: string;
  buyerId: string;
  rentalStartDate: string;
  rentalEndDate: string;
  rentalAmount: number;
  depositAmount: number;
  depositRefunded: boolean;
  status: TransactionStatus;
  createdAt: string;
  paidAt?: string;
}

export interface ToolAnalytics {
  toolId: string;
  views: number;
  bookings: number;
  revenue: number;
}

export interface ToolViewData {
  toolId: string;
  toolName: string;
  views: number;
  bookings: number;
  conversionRate: number;
  revenue: number;
}

export interface SellerListing {
  id: string;
  toolId: string;
  sellerId: string;
  status: "Active" | "Paused" | "Inactive";
  createdAt: string;
  views: number;
  bookings: number;
}

export type ConnectionLevel = "1st" | "2nd" | "3rd" | "none";

export interface UserConnection {
  userId: string;
  targetUserId: string;
  level: ConnectionLevel;
  connectedVia?: string[]; // Array of user names/ids for 2nd and 3rd connections
  connectedAt: string;
}

export interface FollowedUser {
  userId: string;
  followedUserId: string;
  followedAt: string;
}

// User connections data - tracking 1st, 2nd, 3rd degree connections
export const userConnections: UserConnection[] = [
  // Current user (current-user) connections
  { userId: "current-user", targetUserId: "u1", level: "1st", connectedAt: "2026-01-15" }, // 1st degree connection
  { userId: "current-user", targetUserId: "u2", level: "2nd", connectedVia: ["u1"], connectedAt: "2026-02-10" }, // 2nd degree via u1
  { userId: "current-user", targetUserId: "u3", level: "3rd", connectedVia: ["u1", "u2"], connectedAt: "2026-03-05" }, // 3rd degree via u1 and u2
  { userId: "current-user", targetUserId: "u4", level: "none", connectedAt: "2026-04-01" }, // Out of network
];

// User follows - who the current user is following
export const followedUsers: FollowedUser[] = [
  { userId: "current-user", followedUserId: "u1", followedAt: "2026-01-20" },
  { userId: "current-user", followedUserId: "u2", followedAt: "2026-02-15" },
  { userId: "current-user", followedUserId: "u4", followedAt: "2026-03-10" },
];

export const categories = [
  {
    name: "Power Tools", icon: "⚡",
    subcategories: ["Drill", "Sander", "Saw", "Grinder"],
    image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400&h=300&fit=crop",
  },
  {
    name: "Ladders", icon: "🪜",
    subcategories: ["Step Ladder", "Extension Ladder"],
    image: "https://images.unsplash.com/photo-1632923057155-1709362a2f04?w=400&h=300&fit=crop",
  },
  {
    name: "Cleaning", icon: "🧹",
    subcategories: ["Pressure Washer", "Vacuum", "Steam Cleaner"],
    image: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&h=300&fit=crop",
  },
  {
    name: "Electrical", icon: "🔌",
    subcategories: ["Multimeter", "Wire Stripper", "Soldering Iron"],
    image: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=400&h=300&fit=crop",
  },
  {
    name: "Garden", icon: "🌿",
    subcategories: ["Lawn Mower", "Hedge Trimmer", "Leaf Blower"],
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop",
  },
  {
    name: "Plumbing", icon: "🔧",
    subcategories: ["Pipe Wrench", "Plunger", "Snake"],
    image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=400&h=300&fit=crop",
  },
  {
    name: "Painting", icon: "🎨",
    subcategories: ["Spray Gun", "Roller Set", "Scaffolding"],
    image: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=300&fit=crop",
  },
  {
    name: "Hand Tools", icon: "🔨",
    subcategories: ["Toolkit", "Saw", "Measuring Tape"],
    image: "https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=400&h=300&fit=crop",
  },
];

export const owners: ToolOwner[] = [
  { id: "u1", name: "Rahul Sharma", avatar: "", trustScore: 92, verified: true, phoneVerified: true, idVerified: true, isSeller: true, totalRentals: 34, completedRentals: 32, damageReports: 0, memberSince: "Jan 2025" },
  { id: "u2", name: "Priya Patel", avatar: "", trustScore: 78, verified: true, phoneVerified: true, idVerified: false, isSeller: true, totalRentals: 18, completedRentals: 16, damageReports: 1, memberSince: "Mar 2025" },
  { id: "u3", name: "Amit Singh", avatar: "", trustScore: 55, verified: false, phoneVerified: true, idVerified: false, isSeller: true, totalRentals: 8, completedRentals: 6, damageReports: 2, memberSince: "Sep 2025" },
  { id: "u4", name: "Sneha Reddy", avatar: "", trustScore: 88, verified: true, phoneVerified: true, idVerified: true, isSeller: true, totalRentals: 25, completedRentals: 24, damageReports: 0, memberSince: "Feb 2025" },
];

export const borrowers: ToolOwner[] = [
  { id: "b1", name: "Vikram Joshi", avatar: "", trustScore: 72, verified: true, phoneVerified: true, idVerified: true, isSeller: false, totalRentals: 12, completedRentals: 11, damageReports: 1, memberSince: "Apr 2025" },
  { id: "b2", name: "Ananya Gupta", avatar: "", trustScore: 45, verified: false, phoneVerified: true, idVerified: false, isSeller: false, totalRentals: 3, completedRentals: 2, damageReports: 1, memberSince: "Dec 2025" },
];

export const tools: Tool[] = [
  {
    id: "t1", name: "Bosch Impact Drill", description: "Professional-grade impact drill perfect for concrete and masonry work. Comes with a set of drill bits.", pricePerDay: 150, deposit: 500, category: "Power Tools", subcategory: "Drill",
    images: ["https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1586864387935-fc5fcd6b2d44?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1559056199-641a0ac8b8d5?w=600&h=400&fit=crop"],
    owner: owners[0], distance: 1.2, available: true, location: "Vijay Nagar, Indore",
    usageGuide: "1. Insert the correct drill bit for your material (masonry bit for concrete, wood bit for wood).\n2. Set the torque level — use high for concrete, medium for wood.\n3. Hold the drill firmly with both hands.\n4. Start at slow speed, then increase gradually.\n5. Do NOT force the drill — let the bit do the work.\n6. Wear safety goggles and ear protection.\n7. After use, remove the bit and wipe down the chuck.",
    productReviews: [
      { id: "pr1", toolId: "t1", reviewerName: "Vikram J.", rating: 5, comment: "Excellent drill! Very powerful and durable. Perfect for my construction work.", createdAt: "2026-03-15" },
      { id: "pr2", toolId: "t1", reviewerName: "Ananya G.", rating: 4, comment: "Great tool, works smoothly. The speed control is very helpful.", createdAt: "2026-02-28" },
    ],
  },
  {
    id: "t2", name: "6ft Aluminium Ladder", description: "Sturdy aluminium step ladder, great for painting and ceiling work.", pricePerDay: 80, deposit: 300, category: "Ladders", subcategory: "Step Ladder",
    images: ["https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1632923057155-1709362a2f04?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1565934250335-2d0e2e53e4ef?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1552631881-3b63ba6b5d81?w=600&h=400&fit=crop"],
    owner: owners[1], distance: 2.5, available: true, location: "Bhanwarkunj, Indore",
    usageGuide: "1. Open the ladder fully and lock the spreader bars.\n2. Place on flat, stable ground only.\n3. Never stand on the top two steps.\n4. Maintain 3 points of contact at all times.\n5. Do not lean to the side — reposition the ladder instead.\n6. Max weight capacity: 120 kg.",
    productReviews: [
      { id: "pr3", toolId: "t2", reviewerName: "Priya S.", rating: 5, comment: "Very sturdy and reliable. Best ladder I've rented!", createdAt: "2026-03-20" },
      { id: "pr4", toolId: "t2", reviewerName: "Rajesh K.", rating: 5, comment: "Perfect for my painting project. Very stable and lightweight.", createdAt: "2026-03-18" },
    ],
  },
  {
    id: "t3", name: "Karcher Pressure Washer", description: "High-pressure washer for cleaning cars, driveways, and patios.", pricePerDay: 250, deposit: 1000, category: "Cleaning", subcategory: "Pressure Washer",
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop"],
    owner: owners[2], distance: 3.8, available: false, location: "Rau, Indore",
  },
  {
    id: "t4", name: "Bosch Circular Saw", description: "Powerful circular saw for woodworking projects.", pricePerDay: 200, deposit: 800, category: "Power Tools", subcategory: "Saw",
    images: ["https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=400&fit=crop"],
    owner: owners[3], distance: 0.8, available: true, location: "MG Road, Indore",
    usageGuide: "1. Clamp the workpiece securely before cutting.\n2. Set the blade depth to 5mm more than material thickness.\n3. Wait for full blade speed before starting the cut.\n4. Follow the guide line, do not twist the blade.\n5. Let the blade stop completely before lifting.\n6. Always wear safety goggles and hearing protection.",
    productReviews: [
      { id: "pr5", toolId: "t4", reviewerName: "Suresh M.", rating: 5, comment: "Amazing saw! Cuts through wood like butter. Very precise.", createdAt: "2026-03-12" },
      { id: "pr6", toolId: "t4", reviewerName: "Neha D.", rating: 4, comment: "Great tool for woodworking. Motor is quite powerful.", createdAt: "2026-02-25" },
    ],
  },
  {
    id: "t5", name: "Stanley Toolkit (65 pcs)", description: "Complete hand tool kit with wrenches, screwdrivers, pliers and more.", pricePerDay: 100, deposit: 400, category: "Hand Tools", subcategory: "Toolkit",
    images: ["https://images.unsplash.com/photo-1581147036324-c17ac41f3e6a?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1609408059192-e2f7e9c70a47?w=600&h=400&fit=crop", "https://images.unsplash.com/photo-1578926078328-123456789012?w=600&h=400&fit=crop"],
    owner: owners[0], distance: 1.5, available: true, location: "Vijay Nagar, Indore",
    productReviews: [
      { id: "pr7", toolId: "t5", reviewerName: "Rohan P.", rating: 5, comment: "Excellent toolkit! All tools are high quality and well-organized.", createdAt: "2026-03-10" },
      { id: "pr8", toolId: "t5", reviewerName: "Maya S.", rating: 4, comment: "Very comprehensive set. Perfect for home repairs.", createdAt: "2026-02-20" },
    ],
  },
  {
    id: "t6", name: "Makita Angle Grinder", description: "Heavy-duty angle grinder for cutting and grinding metal.", pricePerDay: 180, deposit: 600, category: "Power Tools", subcategory: "Grinder",
    images: ["https://images.unsplash.com/photo-1530124566582-a45a7c78ec43?w=600&h=400&fit=crop"],
    owner: owners[1], distance: 4.5, available: true, location: "Khajrana, Indore",
    usageGuide: "1. Attach the correct disc — cutting disc for cutting, grinding disc for grinding.\n2. Ensure the guard is properly positioned.\n3. Hold with both hands, brace against the workpiece.\n4. Let the disc reach full speed before contact.\n5. Move along the cut line slowly and steadily.\n6. ALWAYS wear face shield, gloves, and ear protection.",
  },
  {
    id: "t7", name: "Digital Multimeter", description: "Professional digital multimeter for electrical testing and diagnostics.", pricePerDay: 60, deposit: 200, category: "Electrical", subcategory: "Multimeter",
    images: ["https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=600&h=400&fit=crop"],
    owner: owners[3], distance: 1.5, available: true, location: "Sudama Nagar, Indore",
  },
  {
    id: "t8", name: "Honda Lawn Mower", description: "Petrol-powered lawn mower for medium to large gardens.", pricePerDay: 300, deposit: 1500, category: "Garden", subcategory: "Lawn Mower",
    images: ["https://images.unsplash.com/photo-1590212151175-e31b2a227e6d?w=600&h=400&fit=crop"],
    owner: owners[0], distance: 6.5, available: true, location: "Palasia, Indore",
  },
  {
    id: "t9", name: "Paint Spray Gun", description: "HVLP spray gun for smooth, even paint application on walls and furniture.", pricePerDay: 120, deposit: 400, category: "Painting", subcategory: "Spray Gun",
    images: ["https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=600&h=400&fit=crop"],
    owner: owners[2], distance: 1.8, available: true, location: "Nanda Nagar, Indore",
  },
  {
    id: "t10", name: "Heavy Duty Pipe Wrench", description: "24-inch pipe wrench for plumbing work and heavy-duty applications.", pricePerDay: 50, deposit: 150, category: "Plumbing", subcategory: "Pipe Wrench",
    images: ["https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&h=400&fit=crop"],
    owner: owners[1], distance: 5.0, available: true, location: "Geeta Bhawan, Indore",
  },
  {
    id: "t11", name: "Extension Ladder 12ft", description: "Extendable aluminium ladder, ideal for outdoor and rooftop work.", pricePerDay: 120, deposit: 500, category: "Ladders", subcategory: "Extension Ladder",
    images: ["https://images.unsplash.com/photo-1632923057155-1709362a2f04?w=600&h=400&fit=crop"],
    owner: owners[3], distance: 2.8, available: true, location: "Lokmanya Nagar, Indore",
  },
  {
    id: "t12", name: "Steam Cleaner Pro", description: "Multi-surface steam cleaner for deep cleaning floors, carpets and upholstery.", pricePerDay: 180, deposit: 600, category: "Cleaning", subcategory: "Steam Cleaner",
    images: ["https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&h=400&fit=crop"],
    owner: owners[0], distance: 1.0, available: true, location: "Vijay Nagar, Indore",
  },
  {
    id: "t13", name: "Orbital Sander", description: "Random orbital sander for smooth finishing on wood surfaces.", pricePerDay: 100, deposit: 350, category: "Power Tools", subcategory: "Sander",
    images: ["https://images.unsplash.com/photo-1590479773265-7464e5d48118?w=600&h=400&fit=crop"],
    owner: owners[2], distance: 3.5, available: false, location: "Rajwada, Indore",
  },
  {
    id: "t14", name: "Hedge Trimmer Electric", description: "Electric hedge trimmer for shaping hedges and shrubs.", pricePerDay: 140, deposit: 450, category: "Garden", subcategory: "Hedge Trimmer",
    images: ["https://images.unsplash.com/photo-1592419044706-39796d40f98c?w=600&h=400&fit=crop"],
    owner: owners[1], distance: 4.8, available: true, location: "Tejaji Nagar, Indore",
  },
  {
    id: "t15", name: "Soldering Iron Kit", description: "60W adjustable temperature soldering iron with accessories.", pricePerDay: 40, deposit: 150, category: "Electrical", subcategory: "Soldering Iron",
    images: ["https://images.unsplash.com/photo-1588599376442-6c4c1fc8a514?w=600&h=400&fit=crop"],
    owner: owners[3], distance: 5.8, available: true, location: "Yeshwant Niwas, Indore",
  },
  {
    id: "t16", name: "Paint Roller Set Pro", description: "Professional paint roller set with extension pole and multiple sleeves.", pricePerDay: 60, deposit: 200, category: "Painting", subcategory: "Roller Set",
    images: ["https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&h=400&fit=crop"],
    owner: owners[0], distance: 0.3, available: true, location: "Vijay Nagar, Indore",
  },
];

export const myRentals: Rental[] = [
  // Active rentals
  { id: "r1", tool: tools[0], status: "BORROWED", depositStatus: "LOCKED", startDate: "2026-04-10", endDate: "2026-04-14", totalPrice: 600, amountDeposited: 500,
    borrower: borrowers[0],
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-04-10 11:30", recordedBy: "current-user-id", recordedByName: "You" },
    pickupConditionPending: false,
    chatMessages: [
      { id: "m1", senderId: "u1", senderName: "Rahul Sharma", text: "Hi! Your request is approved. You can pick up the drill tomorrow.", timestamp: "2026-04-09 10:30" },
      { id: "m2", senderId: "me", senderName: "You", text: "Great! I'll come by around 11 AM.", timestamp: "2026-04-09 10:45" },
      { id: "m3", senderId: "u1", senderName: "Rahul Sharma", text: "Perfect, see you then!", timestamp: "2026-04-09 11:00" },
    ],
  },
  { id: "r3", tool: tools[4], status: "REQUESTED", depositStatus: "LOCKED", startDate: "2026-04-15", endDate: "2026-04-17", totalPrice: 200, amountDeposited: 400, borrower: borrowers[0],
    chatMessages: [
      { id: "m10", senderId: "me", senderName: "You", text: "Hi! I'd like to rent the Stanley Toolkit for 2 days.", timestamp: "2026-04-14 09:00" },
      { id: "m11", senderId: "u1", senderName: "Rahul Sharma", text: "Sure, I'll review your request shortly.", timestamp: "2026-04-14 09:30" },
    ],
  },
  { id: "r4", tool: tools[3], status: "APPROVED", depositStatus: "LOCKED", startDate: "2026-04-20", endDate: "2026-04-23", totalPrice: 600, amountDeposited: 800, borrower: borrowers[1],
    chatMessages: [
      { id: "m20", senderId: "u4", senderName: "Sneha Reddy", text: "Your request for the Circular Saw is approved! 🎉", timestamp: "2026-04-19 14:00" },
      { id: "m21", senderId: "me", senderName: "You", text: "Awesome! When can I pick it up?", timestamp: "2026-04-19 14:15" },
      { id: "m22", senderId: "u4", senderName: "Sneha Reddy", text: "Anytime after 10 AM tomorrow at MG Road. I'll keep it ready.", timestamp: "2026-04-19 14:20" },
      { id: "m23", senderId: "me", senderName: "You", text: "Perfect, I'll be there by 11 AM. Thanks!", timestamp: "2026-04-19 14:25" },
    ],
  },

  // Past rentals
  { id: "r2", tool: tools[1], status: "RETURNED", depositStatus: "LOCKED", startDate: "2026-04-01", endDate: "2026-04-03", totalPrice: 160, amountDeposited: 300, borrower: borrowers[0],
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-04-01 10:00", recordedBy: "current-user-id", recordedByName: "You" },
    pickupConditionPending: false,
    returnConditionPending: true,
  },
  { id: "r5", tool: tools[6], status: "RETURNED", depositStatus: "RELEASED", startDate: "2026-03-28", endDate: "2026-03-30", totalPrice: 120, amountDeposited: 200, borrower: borrowers[1],
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-28 14:00", recordedBy: "current-user-id", recordedByName: "You" },
    pickupConditionPending: false,
    returnCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-30 16:00", recordedBy: "u3", recordedByName: "Amit Singh" },
    returnConditionPending: false,
    depositDeduction: { percentage: 0, recordedAt: "2026-03-30 16:00", recordedBy: "u3" },
    depositRefundAmount: 200,
  },
  { id: "r6", tool: tools[9], status: "RETURNED", depositStatus: "RELEASED", startDate: "2026-03-20", endDate: "2026-03-22", totalPrice: 100, amountDeposited: 150, borrower: borrowers[0],
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-20 09:00", recordedBy: "current-user-id", recordedByName: "You" },
    pickupConditionPending: false,
    returnCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-22 17:00", recordedBy: "u1", recordedByName: "Rahul Sharma" },
    returnConditionPending: false,
    depositDeduction: { percentage: 0, recordedAt: "2026-03-22 17:00", recordedBy: "u1" },
    depositRefundAmount: 150,
  },
  { id: "r7", tool: tools[2], status: "RETURNED", depositStatus: "RELEASED", startDate: "2026-03-10", endDate: "2026-03-13", totalPrice: 750, amountDeposited: 1000, borrower: borrowers[1],
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-10 11:00", recordedBy: "current-user-id", recordedByName: "You" },
    pickupConditionPending: false,
    returnCondition: { status: "DAMAGED", damageLevel: "MINOR", description: "Small dent on the housing", images: [], timestamp: "2026-03-13 14:00", recordedBy: "u2", recordedByName: "Priya Patel" },
    returnConditionPending: false,
    depositDeduction: { percentage: 10, reason: "Minor damage - small dent on housing", recordedAt: "2026-03-13 14:00", recordedBy: "u2" },
    depositRefundAmount: 900,
  },
  { 
    id: "r-hist-1", tool: tools[2], status: "COMPLETED", depositStatus: "RELEASED", startDate: "2026-03-10", endDate: "2026-03-12", totalPrice: 400, amountDeposited: 1000, 
    borrower: borrowers[0], completedAt: "2026-03-13",
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-10 10:00", recordedBy: "current-user", recordedByName: "You" },
    returnCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-12 18:00", recordedBy: "u2", recordedByName: "Priya Patel" }
  },
  { 
    id: "r-hist-2", tool: tools[5], status: "RETURNED", depositStatus: "RELEASED", startDate: "2026-02-25", endDate: "2026-03-01", totalPrice: 900, amountDeposited: 600, 
    borrower: borrowers[0], returnedAt: "2026-03-01",
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-02-25 09:30", recordedBy: "current-user", recordedByName: "You" },
    returnCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-03-01 17:00", recordedBy: "u1", recordedByName: "Rahul Sharma" }
  },
  { 
    id: "r-hist-3", tool: tools[8], status: "COMPLETED", depositStatus: "RELEASED", startDate: "2026-02-10", endDate: "2026-02-12", totalPrice: 240, amountDeposited: 400, 
    borrower: borrowers[0], completedAt: "2026-02-14",
    pickupCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-02-10 11:00", recordedBy: "current-user", recordedByName: "You" },
    returnCondition: { status: "GOOD", damageLevel: "NONE", images: [], timestamp: "2026-02-12 16:30", recordedBy: "u3", recordedByName: "Amit Singh" }
  },
];

export const myListings: Rental[] = [
  { id: "l1", tool: tools[2], status: "APPROVED", depositStatus: "LOCKED", startDate: "2026-04-12", endDate: "2026-04-15", totalPrice: 750, borrower: borrowers[0],
    chatMessages: [
      { id: "m4", senderId: "b1", senderName: "Vikram Joshi", text: "Hey, can I pick it up at 3 PM?", timestamp: "2026-04-11 14:00" },
      { id: "m5", senderId: "me", senderName: "You", text: "Sure, 3 PM works fine.", timestamp: "2026-04-11 14:15" },
    ],
  },
  { id: "l2", tool: tools[5], status: "REQUESTED", depositStatus: "LOCKED", startDate: "2026-04-16", endDate: "2026-04-18", totalPrice: 360, borrower: borrowers[1] },
];

export const negotiatedOffers: NegotiatedOffer[] = [
  {
    id: "o1",
    toolId: "t1",
    customerId: "b1",
    ownerId: "u1",
    proposedPrice: 120,
    originalPrice: 150,
    status: "PENDING",
    startDate: "2026-04-20",
    endDate: "2026-04-22",
    createdAt: "2026-04-16 10:00",
    expiresAt: "2026-04-16 12:00",
  },
];

export const requests: Request[] = [
  {
    id: "req-1",
    toolId: "t1",
    buyerId: "b1",
    sellerId: "u1",
    proposedPrice: 120,
    startDate: "2026-04-20",
    endDate: "2026-04-22",
    message: "Would you accept ₹120/day? I have a small home repair project.",
    status: "PENDING",
    createdAt: "2026-04-16 10:00",
    updatedAt: "2026-04-16 10:00",
    expiresAt: "2026-04-17 10:00",
  },
  {
    id: "req-2",
    toolId: "t2",
    buyerId: "b1",
    sellerId: "u2",
    proposedPrice: 150,
    startDate: "2026-04-25",
    endDate: "2026-04-26",
    message: "Perfect timing for my project!",
    status: "ACCEPTED",
    createdAt: "2026-04-14 14:00",
    updatedAt: "2026-04-15 10:00",
    expiresAt: "2026-04-18 14:00",
  },
];

export const wishlistItems: WishlistItem[] = [
  { id: "w1", userId: "current-user", toolId: "t1", createdAt: "2026-04-10 09:00" },
  { id: "w2", userId: "current-user", toolId: "t5", createdAt: "2026-04-11 15:30" },
  { id: "w3", userId: "current-user", toolId: "t8", createdAt: "2026-04-12 11:45" },
];

export const rentalRatings: RentalRating[] = [
  { id: "rating-1", rentalId: "r2", rating: 5, comment: "Great ladder! Very sturdy and well-maintained. Rahul was very helpful. Will rent again!", createdAt: "2026-04-03 16:30", updatedAt: "2026-04-03 16:30" },
  { id: "rating-2", rentalId: "r5", rating: 4, comment: "Good multimeter. Works perfectly. A bit compact but does the job.", createdAt: "2026-03-30 14:15", updatedAt: "2026-03-30 14:15" },
  { id: "rating-3", rentalId: "r6", rating: 5, comment: "Excellent pipe wrench! Heavy duty and in perfect condition. Priya's service was top notch.", createdAt: "2026-03-22 17:45", updatedAt: "2026-03-22 17:45" },
  { id: "rating-4", rentalId: "r7", rating: 4, comment: "Pressure washer works great. Only minor issue with the nozzle adjustment.", createdAt: "2026-03-13 15:20", updatedAt: "2026-03-13 15:20" },
  { id: "rating-5", rentalId: "r8", rating: 5, comment: "Amazing lawn mower! Made my garden look perfect. Rahul was very responsive and the tool was in excellent condition.", createdAt: "2026-03-03 18:00", updatedAt: "2026-03-03 18:00" },
];

export const transactions: Transaction[] = [
  // Current user transactions
  {
    id: "txn-demo-1",
    sellerId: "current-user",
    toolId: "t1",
    buyerId: "b1",
    rentalStartDate: "2026-04-10",
    rentalEndDate: "2026-04-14",
    rentalAmount: 600,
    depositAmount: 500,
    depositRefunded: false,
    status: "PENDING",
    createdAt: "2026-04-10 08:00",
  },
  {
    id: "txn-demo-2",
    sellerId: "current-user",
    toolId: "t4",
    buyerId: "b2",
    rentalStartDate: "2026-04-05",
    rentalEndDate: "2026-04-08",
    rentalAmount: 750,
    depositAmount: 1000,
    depositRefunded: true,
    status: "PAID",
    createdAt: "2026-04-05 08:00",
    paidAt: "2026-04-08 17:00",
  },
  {
    id: "txn-demo-3",
    sellerId: "current-user",
    toolId: "t8",
    buyerId: "b1",
    rentalStartDate: "2026-03-28",
    rentalEndDate: "2026-03-31",
    rentalAmount: 900,
    depositAmount: 1500,
    depositRefunded: true,
    status: "PAID",
    createdAt: "2026-03-28 08:00",
    paidAt: "2026-03-31 18:00",
  },
  {
    id: "txn-demo-4",
    sellerId: "current-user",
    toolId: "t5",
    buyerId: "b2",
    rentalStartDate: "2026-03-20",
    rentalEndDate: "2026-03-22",
    rentalAmount: 200,
    depositAmount: 400,
    depositRefunded: true,
    status: "PAID",
    createdAt: "2026-03-20 08:00",
    paidAt: "2026-03-22 18:00",
  },

  // Other sellers' transactions
  {
    id: "txn-1",
    sellerId: "u1",
    toolId: "t1",
    buyerId: "b1",
    rentalStartDate: "2026-04-10",
    rentalEndDate: "2026-04-14",
    rentalAmount: 600,
    depositAmount: 500,
    depositRefunded: false,
    status: "PENDING",
    createdAt: "2026-04-10 08:00",
  },
  {
    id: "txn-2",
    sellerId: "u1",
    toolId: "t1",
    buyerId: "b2",
    rentalStartDate: "2026-04-01",
    rentalEndDate: "2026-04-04",
    rentalAmount: 450,
    depositAmount: 500,
    depositRefunded: true,
    status: "PAID",
    createdAt: "2026-04-01 08:00",
    paidAt: "2026-04-04 17:00",
  },
  {
    id: "txn-3",
    sellerId: "u1",
    toolId: "t5",
    buyerId: "b1",
    rentalStartDate: "2026-03-20",
    rentalEndDate: "2026-03-22",
    rentalAmount: 200,
    depositAmount: 400,
    depositRefunded: true,
    status: "PAID",
    createdAt: "2026-03-20 08:00",
    paidAt: "2026-03-22 18:00",
  },
];

export const toolAnalytics: ToolViewData[] = [
  { toolId: "t1", toolName: "Bosch Impact Drill", views: 124, bookings: 8, conversionRate: 6.45, revenue: 2400 },
  { toolId: "t2", toolName: "6ft Aluminium Ladder", views: 98, bookings: 6, conversionRate: 6.12, revenue: 480 },
  { toolId: "t5", toolName: "Stanley Toolkit (65 pcs)", views: 87, bookings: 5, conversionRate: 5.75, revenue: 500 },
  { toolId: "t8", toolName: "Honda Lawn Mower", views: 156, bookings: 4, conversionRate: 2.56, revenue: 900 },
  { toolId: "t12", toolName: "Steam Cleaner Pro", views: 112, bookings: 7, conversionRate: 6.25, revenue: 1260 },
];

// Seller listings - tools listed by each seller
export const sellerListings: SellerListing[] = [
  // Current demo user (current-user) listings
  { id: "sl-demo-1", toolId: "t1", sellerId: "current-user", status: "Active", createdAt: "2026-02-15", views: 124, bookings: 8 },
  { id: "sl-demo-2", toolId: "t4", sellerId: "current-user", status: "Active", createdAt: "2026-02-12", views: 134, bookings: 9 },
  { id: "sl-demo-3", toolId: "t8", sellerId: "current-user", status: "Active", createdAt: "2026-03-01", views: 156, bookings: 4 },
  { id: "sl-demo-4", toolId: "t12", sellerId: "current-user", status: "Paused", createdAt: "2026-01-20", views: 112, bookings: 7 },
  { id: "sl-demo-5", toolId: "t5", sellerId: "current-user", status: "Active", createdAt: "2026-02-10", views: 87, bookings: 5 },

  // Rahul Sharma (u1) listings
  { id: "sl-1", toolId: "t1", sellerId: "u1", status: "Active", createdAt: "2026-02-15", views: 124, bookings: 8 },
  { id: "sl-2", toolId: "t5", sellerId: "u1", status: "Active", createdAt: "2026-02-10", views: 87, bookings: 5 },
  { id: "sl-3", toolId: "t8", sellerId: "u1", status: "Active", createdAt: "2026-03-01", views: 156, bookings: 4 },
  { id: "sl-4", toolId: "t12", sellerId: "u1", status: "Paused", createdAt: "2026-01-20", views: 112, bookings: 7 },
  { id: "sl-5", toolId: "t16", sellerId: "u1", status: "Active", createdAt: "2026-03-10", views: 65, bookings: 3 },

  // Priya Patel (u2) listings
  { id: "sl-6", toolId: "t2", sellerId: "u2", status: "Active", createdAt: "2026-02-20", views: 98, bookings: 6 },
  { id: "sl-7", toolId: "t6", sellerId: "u2", status: "Active", createdAt: "2026-02-25", views: 78, bookings: 4 },
  { id: "sl-8", toolId: "t10", sellerId: "u2", status: "Active", createdAt: "2026-03-05", views: 45, bookings: 2 },
  { id: "sl-9", toolId: "t14", sellerId: "u2", status: "Paused", createdAt: "2026-01-15", views: 56, bookings: 3 },

  // Amit Singh (u3) listings
  { id: "sl-10", toolId: "t3", sellerId: "u3", status: "Inactive", createdAt: "2026-02-01", views: 120, bookings: 5 },
  { id: "sl-11", toolId: "t9", sellerId: "u3", status: "Active", createdAt: "2026-02-28", views: 92, bookings: 4 },
  { id: "sl-12", toolId: "t13", sellerId: "u3", status: "Active", createdAt: "2026-03-08", views: 71, bookings: 2 },

  // Sneha Reddy (u4) listings
  { id: "sl-13", toolId: "t4", sellerId: "u4", status: "Active", createdAt: "2026-02-12", views: 134, bookings: 9 },
  { id: "sl-14", toolId: "t7", sellerId: "u4", status: "Active", createdAt: "2026-02-18", views: 68, bookings: 4 },
  { id: "sl-15", toolId: "t11", sellerId: "u4", status: "Active", createdAt: "2026-03-03", views: 105, bookings: 5 },
  { id: "sl-16", toolId: "t15", sellerId: "u4", status: "Paused", createdAt: "2026-01-25", views: 42, bookings: 1 },
];

export function getTrustLevel(score: number): TrustLevel {
  if (score >= 80) return "trusted";
  if (score >= 60) return "verified";
  return "basic";
}

export function getTrustLabel(score: number): string {
  if (score >= 80) return "Trusted User";
  if (score >= 60) return "Verified User";
  return "Basic User";
}

export function scoreToStars(score: number): number {
  return Math.round((score / 100) * 5 * 10) / 10;
}
