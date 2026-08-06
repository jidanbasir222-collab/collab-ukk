"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  Search,
  MapPin,
  Calendar,
  Clock,
  Ticket,
  LogOut,
  Music,
  Radio,
  Headphones,
  ShoppingCart,
  ChevronRight,
  Star,
  Users,
  TrendingUp,
  Filter,
  Package,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
} from "lucide-react";

const Instagram = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const categoryColors = {
  Pop: { bg: "bg-pink-500/10", text: "text-pink-400", border: "border-pink-500/20", glow: "shadow-pink-500/10" },
  Rock: { bg: "bg-teal-500/10", text: "text-teal-400", border: "border-teal-500/20", glow: "shadow-teal-500/10" },
  Jazz: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", glow: "shadow-purple-500/10" },
  Indie: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", glow: "shadow-amber-500/10" },
  Festival: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", glow: "shadow-emerald-500/10" },
};

const getCategoryIcon = (cat) => {
  switch (cat) {
    case "Pop": return <Music className="w-3 h-3" />;
    case "Rock": return <Zap className="w-3 h-3" />;
    case "Jazz": return <Radio className="w-3 h-3" />;
    case "Indie": return <Headphones className="w-3 h-3" />;
    default: return <Music className="w-3 h-3" />;
  }
};

const formatIDR = (num) => {
  if (num >= 1000000) return `Rp ${(num / 1000000).toFixed(1)}M`;
  return `Rp ${num.toLocaleString("id-ID")}`;
};

export default function UserPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeView, setActiveView] = useState("events"); // "events" | "orders"
  const [showOrderDetail, setShowOrderDetail] = useState(null);

  const categories = ["Semua", "Pop", "Rock", "Jazz", "Indie", "Festival"];

  // Fetch user session
  useEffect(() => {
    const stored = localStorage.getItem("ep_user");
    if (!stored) {
      router.replace("/login");
      return;
    }
    try {
      const parsedUser = JSON.parse(stored);
      if (parsedUser.role === "admin") {
        router.replace("/admin");
        return;
      }
      setUser(parsedUser);
    } catch {
      localStorage.removeItem("ep_user");
      router.replace("/login");
    }
  }, [router]);

  // Fetch events from backend
  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [evRes, ordRes] = await Promise.all([
          fetch("http://localhost:5000/api/events/public"),
          fetch(`http://localhost:5000/api/orders/user/${user.id}`),
        ]);
        if (evRes.ok) {
          const evData = await evRes.json();
          setEvents(evData);
        }
        if (ordRes.ok) {
          const ordData = await ordRes.json();
          setOrders(ordData);
        }
      } catch {
        // Fallback mock data
        setEvents([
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
          },
        ]);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("ep_user");
    router.replace("/login");
  };

  const filteredEvents = events.filter((ev) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      ev.name.toLowerCase().includes(q) ||
      ev.artist.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q);
    const matchCat = selectedCategory === "Semua" || ev.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "PENDING":
        return { icon: <AlertCircle className="w-3 h-3" />, text: "Menunggu Verifikasi", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
      case "PAID":
        return { icon: <CheckCircle2 className="w-3 h-3" />, text: "Pembayaran Diterima", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" };
      case "REJECTED":
        return { icon: <XCircle className="w-3 h-3" />, text: "Ditolak", cls: "bg-red-500/10 text-red-400 border-red-500/30" };
      default:
        return { icon: null, text: status, cls: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30" };
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] font-sans flex flex-col">
      {/* Order Detail Modal */}
      {showOrderDetail && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141419] border border-[#26262f] rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button onClick={() => setShowOrderDetail(null)} className="absolute right-4 top-4 text-[#8b8b9a] hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white mb-1">Detail Pesanan</h3>
            <p className="text-xs text-[#8b8b9a] mb-5 border-b border-[#26262f]/40 pb-3 font-mono">{showOrderDetail.orderId}</p>

            {(() => {
              const badge = getStatusBadge(showOrderDetail.status);
              return (
                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl border mb-5 ${badge.cls}`}>
                  {badge.icon}
                  <span>{badge.text}</span>
                </div>
              );
            })()}

            <div className="flex flex-col gap-3 text-xs mb-5">
              {[
                { label: "Event", value: showOrderDetail.event },
                { label: "Jumlah Tiket", value: `${showOrderDetail.quantity || 1} tiket` },
                { label: "Total Bayar", value: formatIDR(showOrderDetail.totalBayar) },
                { label: "Metode Pembayaran", value: showOrderDetail.paymentMethod || "-" },
                { label: "Tanggal Order", value: showOrderDetail.createdAt ? new Date(showOrderDetail.createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between border-b border-[#26262f]/30 pb-2">
                  <span className="text-[#8b8b9a]">{label}:</span>
                  <span className="text-white font-bold">{value}</span>
                </div>
              ))}
            </div>

            {showOrderDetail.status === "PAID" && (
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-xs text-emerald-400 font-bold">Tiket Telah Dikonfirmasi!</p>
                <p className="text-[10px] text-[#8b8b9a] mt-1">Tunjukkan halaman ini saat memasuki venue.</p>
              </div>
            )}

            {showOrderDetail.status === "PENDING" && (
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 text-center">
                <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                <p className="text-xs text-amber-400 font-bold">Menunggu Verifikasi Admin</p>
                <p className="text-[10px] text-[#8b8b9a] mt-1">Admin sedang memverifikasi pembayaranmu. Proses 1x24 jam.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-xl border-b border-[#26262f]/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff3b70] to-[#8b5cf6] flex items-center justify-center shadow-md shadow-[#ff3b70]/25">
              <Zap className="w-4.5 h-4.5 text-white fill-white" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white tracking-wide leading-none">Electric Pulse</h2>
              <p className="text-[9px] text-[#ff3b70] tracking-widest uppercase font-bold leading-none mt-0.5">Tiket Konser</p>
            </div>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1 bg-[#141419] border border-[#26262f] rounded-xl p-1">
            {[
              { id: "events", label: "Jadwal Konser", icon: Calendar },
              { id: "orders", label: "Pesanan Saya", icon: Package },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveView(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeView === id
                    ? "bg-gradient-to-r from-[#ff3b70] to-[#a855f7] text-white shadow-md"
                    : "text-[#8b8b9a] hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
                {id === "orders" && orders.length > 0 && (
                  <span className="bg-[#ff3b70] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-0.5">
                    {orders.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* User + Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5 bg-[#141419] border border-[#26262f] rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#ff3b70] to-[#8b5cf6] flex items-center justify-center text-white text-[10px] font-bold">
                {(user.name || "U").substring(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xs font-bold text-white">{user.name}</span>
                <span className="text-[9px] text-[#8b8b9a] mt-0.5">Member</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#26262f] text-[#8b8b9a] hover:text-white hover:border-[#ff3b70]/30 transition-all text-xs font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:block">Keluar</span>
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      {activeView === "events" && (
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff3b70]/8 via-transparent to-[#8b5cf6]/8 pointer-events-none" />
          <div className="absolute top-0 left-[20%] w-[400px] h-[400px] bg-[#ff3b70]/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 right-[10%] w-[350px] h-[350px] bg-[#8b5cf6]/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 py-16 text-center relative">
            <div className="inline-flex items-center gap-2 bg-[#ff3b70]/10 border border-[#ff3b70]/20 rounded-full px-4 py-1.5 mb-6">
              <Star className="w-3 h-3 text-[#ff3b70] fill-[#ff3b70]" />
              <span className="text-xs text-[#ff3b70] font-semibold tracking-wide">Platform Tiket Konser #1 Indonesia</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-5 leading-tight">
              Temukan Konser<br />
              <span className="gradient-text">Favoritmu</span>
            </h1>
            <p className="text-[#8b8b9a] text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
              Ribuan konser, festival, dan pertunjukan live menunggumu. Pesan tiketmu sekarang dan jadikan setiap momen tak terlupakan.
            </p>

            {/* Stats */}
            <div className="flex items-center justify-center gap-8 flex-wrap">
              {[
                { icon: <Calendar className="w-4 h-4" />, value: `${events.length}+`, label: "Konser Tersedia" },
                { icon: <Users className="w-4 h-4" />, value: "50K+", label: "Penonton" },
                { icon: <TrendingUp className="w-4 h-4" />, value: "100%", label: "Aman & Terpercaya" },
              ].map(({ icon, value, label }, i) => (
                <div key={i} className="flex items-center gap-2 text-[#8b8b9a]">
                  <span className="text-[#ff3b70]">{icon}</span>
                  <span className="font-bold text-white">{value}</span>
                  <span className="text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16">

        {/* ============ EVENTS VIEW ============ */}
        {activeView === "events" && (
          <div>
            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8 sticky top-[73px] z-30 py-4 bg-[#09090b]/95 backdrop-blur-xl border-b border-[#26262f]/30 -mx-6 px-6">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
                <input
                  id="user-search"
                  type="text"
                  placeholder="Cari konser, artis, atau lokasi..."
                  className="w-full bg-[#141419] border border-[#26262f] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/40 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                <Filter className="w-4 h-4 text-[#8b8b9a] shrink-0" />
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? "bg-gradient-to-r from-[#ff3b70] to-[#a855f7] text-white shadow-md"
                        : "bg-[#141419] border border-[#26262f] text-[#8b8b9a] hover:text-white hover:border-[#ff3b70]/30"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Events Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-[#141419] border border-[#26262f] rounded-2xl overflow-hidden animate-pulse">
                    <div className="h-48 bg-[#1e1e28]" />
                    <div className="p-5 flex flex-col gap-3">
                      <div className="h-4 bg-[#1e1e28] rounded w-3/4" />
                      <div className="h-3 bg-[#1e1e28] rounded w-1/2" />
                      <div className="h-3 bg-[#1e1e28] rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-20 h-20 rounded-full bg-[#141419] border border-[#26262f] flex items-center justify-center mx-auto mb-4">
                  <Music className="w-8 h-8 text-[#8b8b9a]" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Tidak Ada Konser Ditemukan</h3>
                <p className="text-sm text-[#8b8b9a]">Coba ubah kata kunci pencarian atau filter kategori.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => {
                  const colors = categoryColors[event.category] || categoryColors.Pop;
                  const occupancy = Math.round((event.sold / event.quota) * 100);
                  const remaining = event.quota - event.sold;
                  const isSoldOut = event.status === "SOLD OUT";

                  return (
                    <div
                      key={event.id}
                      className={`group bg-[#141419] border border-[#26262f] rounded-2xl overflow-hidden hover:border-[#ff3b70]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#ff3b70]/5 hover:-translate-y-1 flex flex-col ${isSoldOut ? "opacity-75" : ""}`}
                    >
                      {/* Event Card Header / Poster */}
                      <div className={`relative h-52 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0d0d10] to-[#141419]`}>
                        {/* Background pattern */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px]" />
                        <div className={`absolute inset-0 bg-gradient-to-br from-[#ff3b70]/10 to-[#8b5cf6]/10`} />

                        {/* Artist Initial Avatar */}
                        <div className="relative z-10 flex flex-col items-center gap-3">
                          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#ff3b70] to-[#8b5cf6] flex items-center justify-center text-white text-2xl font-extrabold shadow-xl shadow-[#ff3b70]/20 group-hover:scale-110 transition-transform duration-300">
                            {event.name.substring(0, 2).toUpperCase()}
                          </div>
                          <span className={`text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 px-3 py-1 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
                            {getCategoryIcon(event.category)}
                            {event.category}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div className="absolute top-3 right-3">
                          {isSoldOut ? (
                            <span className="text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-zinc-500/20 text-zinc-400 border border-zinc-500/30">
                              SOLD OUT
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              TERSEDIA
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Event Card Body */}
                      <div className="p-5 flex flex-col gap-3 flex-1">
                        <div>
                          <h3 className="font-bold text-white text-base leading-snug group-hover:text-[#ff3b70] transition-colors line-clamp-1">
                            {event.name}
                          </h3>
                          <p className="text-xs text-[#8b8b9a] mt-0.5 font-medium">{event.artist}</p>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-xs text-[#8b8b9a]">
                            <Calendar className="w-3.5 h-3.5 text-[#ff3b70] shrink-0" />
                            <span>{new Date(event.date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#8b8b9a]">
                            <Clock className="w-3.5 h-3.5 text-[#ff3b70] shrink-0" />
                            <span>{event.time} WIB</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#8b8b9a]">
                            <MapPin className="w-3.5 h-3.5 text-[#ff3b70] shrink-0" />
                            <span className="line-clamp-1">{event.location}</span>
                          </div>
                        </div>

                        {/* Occupancy Bar */}
                        <div>
                          <div className="flex justify-between text-[10px] text-[#8b8b9a] mb-1.5">
                            <span>Ketersediaan Tiket</span>
                            <span className="font-mono font-bold text-white">{remaining.toLocaleString("id-ID")} tersisa</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#09090b] rounded-full overflow-hidden border border-[#26262f]/30">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                occupancy >= 90 ? "bg-red-500" : occupancy >= 70 ? "bg-amber-500" : "bg-gradient-to-r from-[#ff3b70] to-[#8b5cf6]"
                              }`}
                              style={{ width: `${occupancy}%` }}
                            />
                          </div>
                        </div>

                        {/* Price & CTA */}
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#26262f]/40">
                          <div>
                            <p className="text-[9px] text-[#8b8b9a] uppercase tracking-wider font-bold">Harga Tiket</p>
                            <p className="text-base font-extrabold text-white font-mono">{formatIDR(event.ticketPrice)}</p>
                          </div>

                          <button
                            id={`buy-ticket-${event.id}`}
                            onClick={() => {
                              if (!isSoldOut) {
                                router.push(`/user/checkout?eventId=${event.id}`);
                              }
                            }}
                            disabled={isSoldOut}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isSoldOut
                                ? "bg-[#26262f] text-[#8b8b9a] cursor-not-allowed"
                                : "gradient-btn text-white shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.03] active:scale-[0.97]"
                            }`}
                          >
                            <Ticket className="w-3.5 h-3.5" />
                            {isSoldOut ? "Habis" : "Beli Tiket"}
                            {!isSoldOut && <ChevronRight className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============ ORDERS VIEW ============ */}
        {activeView === "orders" && (
          <div className="pt-8">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-white">Pesanan Saya</h2>
              <p className="text-xs text-[#8b8b9a] mt-1.5 font-medium">Riwayat pembelian tiket dan status pembayaranmu.</p>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-20 flex flex-col items-center gap-4">
                <div className="w-24 h-24 rounded-full bg-[#141419] border border-[#26262f] flex items-center justify-center">
                  <ShoppingCart className="w-10 h-10 text-[#8b8b9a]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Belum Ada Pesanan</h3>
                  <p className="text-sm text-[#8b8b9a] max-w-xs mx-auto">Kamu belum pernah membeli tiket. Yuk cari konser favoritmu!</p>
                </div>
                <button
                  onClick={() => setActiveView("events")}
                  className="gradient-btn text-white px-6 py-3 rounded-xl text-sm font-bold cursor-pointer hover:scale-[1.02] transition-all"
                >
                  Lihat Jadwal Konser
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {orders.map((order) => {
                  const badge = getStatusBadge(order.status);
                  return (
                    <div
                      key={order.orderId}
                      onClick={() => setShowOrderDetail(order)}
                      className="bg-[#141419] border border-[#26262f] rounded-2xl p-5 hover:border-[#ff3b70]/30 transition-all cursor-pointer hover:shadow-xl hover:shadow-[#ff3b70]/5 group"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ff3b70]/20 to-[#8b5cf6]/20 border border-[#ff3b70]/20 flex items-center justify-center text-white font-extrabold text-sm">
                            {order.event?.substring(0, 2).toUpperCase() || "EV"}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm group-hover:text-[#ff3b70] transition-colors">{order.event}</h4>
                            <p className="text-[10px] text-[#8b8b9a] mt-0.5 font-mono">{order.orderId}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xs font-bold text-white font-mono">{formatIDR(order.totalBayar)}</p>
                            <p className="text-[10px] text-[#8b8b9a] mt-0.5">{order.quantity || 1} tiket</p>
                          </div>
                          <div className={`flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1.5 rounded-full border ${badge.cls}`}>
                            {badge.icon}
                            <span>{badge.text}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#8b8b9a] group-hover:text-[#ff3b70] transition-colors" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#141419]/95 backdrop-blur-xl border-t border-[#26262f] px-4 py-3 flex items-center justify-around z-40">
        {[
          { id: "events", label: "Konser", icon: Calendar },
          { id: "orders", label: "Pesanan", icon: Package },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeView === id ? "text-[#ff3b70]" : "text-[#8b8b9a]"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold">{label}</span>
          </button>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-1 text-[#8b8b9a] transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Keluar</span>
        </button>
      </div>
    </div>
  );
}
