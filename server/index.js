const express = require("express");
const cors = require("cors");
require("dotenv").config();
const dataStore = require("./data");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes

// 1. Authentication — LOGIN (Admin & User)
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email dan password wajib diisi." });
  }

  const user = dataStore.getUserByEmail(email);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Email atau Password salah." });
  }

  return res.json({
    success: true,
    message: "Login berhasil.",
    user: { id: user.id, email: user.email, name: user.name, role: user.role }
  });
});

// 2. Authentication — REGISTER (User only)
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Nama, email, dan password wajib diisi." });
  }

  const existingUser = dataStore.getUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ error: "Email sudah terdaftar. Silakan gunakan email lain." });
  }

  const newUser = {
    id: `user_${Date.now()}`,
    name,
    email,
    password,
    role: "user",
    createdAt: new Date().toISOString()
  };

  const saved = dataStore.addUser(newUser);
  res.status(201).json({
    success: true,
    message: "Registrasi berhasil!",
    user: { id: saved.id, email: saved.email, name: saved.name, role: saved.role }
  });
});

// 3. Dashboard Statistics (Admin)
app.get("/api/dashboard/stats", (req, res) => {
  const events = dataStore.getEvents();
  
  const totalEvents = events.length;
  const activeEvents = events.filter(e => e.status === "ACTIVE").length;
  const totalSoldTickets = events.reduce((sum, e) => sum + e.sold, 0);
  const totalRevenue = events.reduce((sum, e) => sum + (e.sold * e.ticketPrice), 0);
  const verifiedRevenueToday = dataStore.getVerifiedRevenueToday();
  const pendingPayments = dataStore.getPayments().filter(p => p.status === "PENDING").length;

  res.json({
    totalEvents,
    activeEvents,
    totalSoldTickets,
    totalRevenue,
    verifiedRevenueToday,
    pendingPayments
  });
});

// 4. Events REST API (Admin - full CRUD)
app.get("/api/events", (req, res) => {
  res.json(dataStore.getEvents());
});

// Public events for user-facing pages (only ACTIVE & SOLD OUT)
app.get("/api/events/public", (req, res) => {
  res.json(dataStore.getPublicEvents());
});

// Single event by ID
app.get("/api/events/:id", (req, res) => {
  const { id } = req.params;
  const events = dataStore.getEvents();
  const event = events.find(e => e.id === id);
  if (!event) {
    return res.status(404).json({ error: "Event tidak ditemukan." });
  }
  res.json(event);
});

app.post("/api/events", (req, res) => {
  const { name, artist, category, date, time, ticketPrice, quota, location, description } = req.body;
  if (!name || !artist || !category || !date || !location) {
    return res.status(400).json({ error: "Field utama event wajib diisi." });
  }

  const newEvent = {
    id: (dataStore.getEvents().length + 1).toString(),
    name,
    artist,
    category,
    date,
    time: time || "19:00",
    location,
    ticketPrice: Number(ticketPrice) || 0,
    quota: Number(quota) || 5000,
    sold: 0,
    status: "ACTIVE",
    description: description || "",
    poster: null,
    banner: null
  };

  const saved = dataStore.addEvent(newEvent);
  res.status(201).json(saved);
});

app.delete("/api/events/:id", (req, res) => {
  const { id } = req.params;
  dataStore.deleteEvent(id);
  res.json({ success: true, message: "Event berhasil dihapus." });
});

// 5. Artists REST API
app.get("/api/artists", (req, res) => {
  res.json(dataStore.getArtists());
});

app.post("/api/artists", (req, res) => {
  const { name, genre, instagram, activeEvents } = req.body;
  if (!name || !instagram) {
    return res.status(400).json({ error: "Nama dan Instagram artis wajib diisi." });
  }

  const newArtist = {
    id: (dataStore.getArtists().length + 1).toString(),
    name,
    genre: (genre || "SYNTHWAVE").toUpperCase(),
    instagram: instagram.startsWith("@") ? instagram : `@${instagram}`,
    activeEvents: Number(activeEvents) || 0,
    avatarIndex: Math.floor(Math.random() * 3)
  };

  const saved = dataStore.addArtist(newArtist);
  res.status(201).json(saved);
});

app.delete("/api/artists/:id", (req, res) => {
  const { id } = req.params;
  dataStore.deleteArtist(id);
  res.json({ success: true, message: "Artis berhasil dihapus." });
});

// 6. Categories REST API
app.get("/api/categories", (req, res) => {
  res.json(dataStore.getCategories());
});

app.post("/api/categories", (req, res) => {
  const { name, icon, color, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Nama kategori wajib diisi." });
  }

  const newCategory = {
    id: (dataStore.getCategories().length + 1).toString(),
    name,
    icon: icon || "music",
    color: color || "pink",
    description: description || "No description provided."
  };

  const saved = dataStore.addCategory(newCategory);
  res.status(201).json(saved);
});

app.delete("/api/categories/:id", (req, res) => {
  const { id } = req.params;
  dataStore.deleteCategory(id);
  res.json({ success: true, message: "Kategori berhasil dihapus." });
});

// 7. Orders REST API (User purchases)
// Create a new order (ticket purchase)
app.post("/api/orders", (req, res) => {
  const { userId, userName, eventId, quantity, paymentMethod, slipData } = req.body;
  if (!userId || !eventId || !quantity || !paymentMethod) {
    return res.status(400).json({ error: "Data order tidak lengkap." });
  }

  const events = dataStore.getEvents();
  const event = events.find(e => e.id === eventId);
  if (!event) {
    return res.status(404).json({ error: "Event tidak ditemukan." });
  }

  if (event.status === "SOLD OUT" || event.status === "CLOSED") {
    return res.status(400).json({ error: "Tiket event ini sudah habis atau event sudah ditutup." });
  }

  const availableTickets = event.quota - event.sold;
  if (Number(quantity) > availableTickets) {
    return res.status(400).json({ error: `Hanya tersedia ${availableTickets} tiket lagi.` });
  }

  const avatarInitials = (userName || "US").substring(0, 2).toUpperCase();
  const totalBayar = event.ticketPrice * Number(quantity);

  const newOrder = {
    orderId: dataStore.generateOrderId(),
    userId,
    user: userName || "User",
    avatar: avatarInitials,
    event: event.name,
    eventId: event.id,
    quantity: Number(quantity),
    totalBayar,
    status: "PENDING",
    paymentMethod,
    transferSlip: !!slipData,
    slipData: slipData || null,
    createdAt: new Date().toISOString()
  };

  const saved = dataStore.addPayment(newOrder);
  res.status(201).json({ success: true, order: saved });
});

// Get orders for a specific user
app.get("/api/orders/user/:userId", (req, res) => {
  const { userId } = req.params;
  const orders = dataStore.getOrdersByUserId(userId);
  res.json(orders);
});

// 8. Payments Verification REST API (Admin)
app.get("/api/payments", (req, res) => {
  res.json(dataStore.getPayments());
});

app.post("/api/payments/:orderId/verify", (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body; // PAID or REJECTED

  if (!["PAID", "REJECTED"].includes(status)) {
    return res.status(400).json({ error: "Status pembayaran tidak valid." });
  }

  const updated = dataStore.updatePaymentStatus(orderId, status);
  if (!updated) {
    return res.status(404).json({ error: "Transaksi pembayaran tidak ditemukan." });
  }

  res.json({ success: true, payment: updated });
});

// Health check endpoint
app.get("/", (req, res) => {
  res.send("Electric Pulse Console Backend API is running successfully!");
});

// Start Server
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
