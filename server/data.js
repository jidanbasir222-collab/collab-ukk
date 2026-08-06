// In-memory data store for the Electric Pulse console

let categories = [
  { id: "1", name: "Pop", description: "Mainstream melodies, catchy hooks, and clean production.", count: 24, icon: "music", color: "pink" },
  { id: "2", name: "Rock", description: "Powerful guitars, driving drums, and energetic vocals.", count: 15, icon: "zap", color: "teal" },
  { id: "3", name: "Jazz", description: "Improvisational rhythms, brass solos, and smooth club vibes.", count: 8, icon: "radio", color: "purple" },
  { id: "4", name: "Indie", description: "Independent production, unique lyricism, and alternative tunes.", count: 12, icon: "headphones", color: "peach" },
  { id: "5", name: "Festival", description: "Multi-artist outdoor concerts and massive experiences.", count: 5, icon: "music", color: "green" }
];

let events = [
  {
    id: "1",
    name: "Neon Night Tour 2024",
    artist: "LUNA & The Stars",
    category: "Pop",
    date: "2026-11-15",
    time: "19:00",
    location: "Stadion Utama GBK, Jakarta",
    ticketPrice: 250000,
    quota: 1000,
    sold: 850,
    status: "ACTIVE",
    description: "Malam yang penuh cahaya neon bersama LUNA & The Stars. Rasakan pengalaman konser yang tak terlupakan!",
    poster: null,
    banner: null
  },
  {
    id: "2",
    name: "Thunderous Echoes",
    artist: "The Iron Strings",
    category: "Rock",
    date: "2026-11-22",
    time: "20:00",
    location: "The Warehouse Arena, Tangerang",
    ticketPrice: 150000,
    quota: 500,
    sold: 500,
    status: "SOLD OUT",
    description: "Rock keras penuh energi dari The Iron Strings. Siapkan dirimu untuk malam yang paling bising!",
    poster: null,
    banner: null
  },
  {
    id: "3",
    name: "Midnight Jazz Collective",
    artist: "Smooth Quartette",
    category: "Jazz",
    date: "2026-10-30",
    time: "21:30",
    location: "Sky Lounge Plaza, Jakarta",
    ticketPrice: 350000,
    quota: 300,
    sold: 120,
    status: "CLOSED",
    description: "Malam yang penuh improvisasi jazz bersama Smooth Quartette di rooftop eksklusif Jakarta.",
    poster: null,
    banner: null
  },
  {
    id: "4",
    name: "Electric Pulse Fest",
    artist: "DJ Static & Friends",
    category: "Festival",
    date: "2026-12-05",
    time: "16:00",
    location: "Beach Club Bali, Seminyak",
    ticketPrice: 500000,
    quota: 3000,
    sold: 2500,
    status: "ACTIVE",
    description: "Festival musik terbesar di Bali! Multi-artis, pesta pantai, dan vibes yang tak tertandingi.",
    poster: null,
    banner: null
  },
  {
    id: "5",
    name: "Indie Vibes Jakarta",
    artist: "Neon Nights",
    category: "Indie",
    date: "2026-12-20",
    time: "18:00",
    location: "Colosseum Club, Jakarta",
    ticketPrice: 175000,
    quota: 800,
    sold: 320,
    status: "ACTIVE",
    description: "Rasakan getaran indie rock terbaik dari Neon Nights langsung di Jakarta.",
    poster: null,
    banner: null
  }
];

let artists = [
  {
    id: "1",
    name: "The Midnight Sun",
    genre: "SYNTHWAVE",
    instagram: "@themidnightsun_live",
    activeEvents: 3,
    avatarIndex: 0
  },
  {
    id: "2",
    name: "Neon Nights",
    genre: "INDIE ROCK",
    instagram: "@neonnights_official",
    activeEvents: 1,
    avatarIndex: 1
  },
  {
    id: "3",
    name: "Velvet Echo",
    genre: "JAZZ FUSION",
    instagram: "@velvet.echo",
    activeEvents: 2,
    avatarIndex: 2
  }
];

let payments = [
  {
    orderId: "#VB-882810",
    user: "Budi Santoso",
    userId: "user1",
    avatar: "BS",
    event: "Born Pink World Tour",
    eventId: "1",
    quantity: 2,
    totalBayar: 1560000,
    status: "PENDING",
    paymentMethod: "Transfer Bank BCA",
    transferSlip: true,
    createdAt: new Date().toISOString()
  },
  {
    orderId: "#VB-882895",
    user: "Sarah Wijaya",
    userId: "user2",
    avatar: "SW",
    event: "Dua Lipa: Radical Optimism",
    eventId: "2",
    quantity: 1,
    totalBayar: 2100000,
    status: "PAID",
    paymentMethod: "QRIS",
    transferSlip: true,
    createdAt: new Date().toISOString()
  },
  {
    orderId: "#VB-882852",
    user: "Michael Chen",
    userId: "user3",
    avatar: "MC",
    event: "Java Jazz Festival 2024",
    eventId: "3",
    quantity: 1,
    totalBayar: 850000,
    status: "REJECTED",
    paymentMethod: "GoPay",
    transferSlip: true,
    createdAt: new Date().toISOString()
  },
  {
    orderId: "#VB-882744",
    user: "Anisa Rahma",
    userId: "user4",
    avatar: "AR",
    event: "LANY Jakarta Tour",
    eventId: "4",
    quantity: 2,
    totalBayar: 1250000,
    status: "PAID",
    paymentMethod: "Transfer Bank Mandiri",
    transferSlip: false,
    createdAt: new Date().toISOString()
  }
];

// Registered users (admin + regular users)
let users = [
  {
    id: "admin1",
    name: "Admin User",
    email: "admin@electricpulse.com",
    password: "admin123",
    role: "admin",
    createdAt: new Date().toISOString()
  },
  {
    id: "user1",
    name: "Budi Santoso",
    email: "user@electricpulse.com",
    password: "user123",
    role: "user",
    createdAt: new Date().toISOString()
  }
];

let verifiedRevenueToday = 45200000;

let orderIdCounter = 882901;

module.exports = {
  // GETTERS
  getCategories: () => categories,
  getEvents: () => events,
  getPublicEvents: () => events.filter(e => e.status === "ACTIVE" || e.status === "SOLD OUT"),
  getArtists: () => artists,
  getPayments: () => payments,
  getVerifiedRevenueToday: () => verifiedRevenueToday,
  getUsers: () => users,
  getUserByEmail: (email) => users.find(u => u.email === email),
  getUserById: (id) => users.find(u => u.id === id),
  getOrdersByUserId: (userId) => payments.filter(p => p.userId === userId),
  generateOrderId: () => `#VB-${orderIdCounter++}`,

  // USER MUTATORS
  addUser: (user) => {
    users.push(user);
    return user;
  },

  // EVENT MUTATORS
  addEvent: (ev) => {
    events.unshift(ev);
    return ev;
  },
  deleteEvent: (id) => {
    events = events.filter(e => e.id !== id);
    return true;
  },

  // CATEGORY MUTATORS
  addCategory: (cat) => {
    categories.push(cat);
    return cat;
  },
  deleteCategory: (id) => {
    categories = categories.filter(c => c.id !== id);
    return true;
  },

  // ARTIST MUTATORS
  addArtist: (art) => {
    artists.push(art);
    return art;
  },
  deleteArtist: (id) => {
    artists = artists.filter(a => a.id !== id);
    return true;
  },

  // PAYMENT MUTATORS
  addPayment: (payment) => {
    payments.unshift(payment);
    return payment;
  },

  updatePaymentStatus: (orderId, newStatus) => {
    const payment = payments.find(p => p.orderId === orderId);
    if (!payment) return null;

    // Check transition to PAID to update stats
    if (payment.status !== "PAID" && newStatus === "PAID") {
      verifiedRevenueToday += payment.totalBayar;
      // Update event sold count
      const event = events.find(e => e.id === payment.eventId);
      if (event) {
        event.sold += payment.quantity || 1;
      }
    }

    payment.status = newStatus;
    return payment;
  }
};
