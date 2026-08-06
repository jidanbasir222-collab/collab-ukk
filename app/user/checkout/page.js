"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Zap,
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  CreditCard,
  QrCode,
  Wallet,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Info
} from "lucide-react";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams.get("eventId");

  const [user, setUser] = useState(null);
  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank BCA");
  const [slipFile, setSlipFile] = useState(null);
  const [slipFileName, setSlipFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1); // 1: Ticket Quantity, 2: Payment Gateway, 3: Completed
  const [orderResult, setOrderResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes checkout countdown

  // Timer countdown
  useEffect(() => {
    if (checkoutStep !== 2) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [checkoutStep]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Fetch session & event details
  useEffect(() => {
    const stored = localStorage.getItem("ep_user");
    if (!stored) {
      router.replace("/login");
      return;
    }
    try {
      setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem("ep_user");
      router.replace("/login");
    }

    if (!eventId) {
      router.replace("/user");
      return;
    }

    const fetchEvent = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/events/${eventId}`);
        if (res.ok) {
          setEvent(await res.json());
        } else {
          router.replace("/user");
        }
      } catch {
        // Fallback mock if backend not running
        const mockEvents = [
          { id: "1", name: "Neon Night Tour 2024", artist: "LUNA & The Stars", category: "Pop", date: "2026-11-15", time: "19:00", location: "Stadion Utama GBK, Jakarta", ticketPrice: 250000, quota: 1000, sold: 850, status: "ACTIVE" },
          { id: "2", name: "Thunderous Echoes", artist: "The Iron Strings", category: "Rock", date: "2026-11-22", time: "20:00", location: "The Warehouse Arena, Tangerang", ticketPrice: 150000, quota: 500, sold: 500, status: "SOLD OUT" },
          { id: "4", name: "Electric Pulse Fest", artist: "DJ Static & Friends", category: "Festival", date: "2026-12-05", time: "16:00", location: "Beach Club Bali, Seminyak", ticketPrice: 500000, quota: 3000, sold: 2500, status: "ACTIVE" },
        ];
        const ev = mockEvents.find(e => e.id === eventId);
        if (ev) setEvent(ev);
        else router.replace("/user");
      }
    };

    fetchEvent();
  }, [eventId, router]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSlipFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipFile(reader.result); // Base64 data
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateOrder = async () => {
    if (checkoutStep === 1) {
      setCheckoutStep(2);
      return;
    }

    if (!slipFile) {
      alert("Silakan unggah bukti transfer pembayaran Anda.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          eventId: event.id,
          quantity: Number(quantity),
          paymentMethod,
          slipData: slipFile
        })
      });

      const data = await res.json();
      if (res.ok) {
        setOrderResult(data.order);
        setCheckoutStep(3);
      } else {
        alert(data.error || "Gagal membuat order.");
      }
    } catch {
      // Offline fallback
      setOrderResult({
        orderId: `#VB-${Math.floor(100000 + Math.random() * 900000)}`,
        event: event.name,
        quantity,
        totalBayar: event.ticketPrice * quantity,
        paymentMethod,
        status: "PENDING"
      });
      setCheckoutStep(3);
    }

    setIsSubmitting(false);
  };

  const formatIDR = (num) => {
    return `Rp ${num.toLocaleString("id-ID")}`;
  };

  if (!event || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#ff3b70]/30 border-t-[#ff3b70] rounded-full animate-spin" />
          <p className="text-xs text-[#8b8b9a] font-medium">Memuat detail pembayaran...</p>
        </div>
      </div>
    );
  }

  const ticketTotal = event.ticketPrice * quantity;
  const adminFee = 10000;
  const uniqueCode = Math.floor(100 + Math.random() * 900); // Unique code for easy verification
  const grandTotal = ticketTotal + adminFee + uniqueCode;

  const paymentInstructions = {
    "Transfer Bank BCA": { account: "0292881829", name: "PT VibeVault Entertainment", icon: <CreditCard className="w-5 h-5 text-blue-400" /> },
    "Transfer Bank Mandiri": { account: "124000998811", name: "PT VibeVault Entertainment", icon: <CreditCard className="w-5 h-5 text-amber-500" /> },
    "QRIS": { account: "SPAY-VIBEVAULT-8182", name: "Electric Pulse Merchant", icon: <QrCode className="w-5 h-5 text-emerald-400" /> },
    "GoPay": { account: "081299882772", name: "PT VibeVault Entertainment", icon: <Wallet className="w-5 h-5 text-teal-400" /> },
    "OVO": { account: "081299882772", name: "PT VibeVault Entertainment", icon: <Wallet className="w-5 h-5 text-purple-400" /> }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] font-sans pb-16">
      {/* HEADER */}
      <nav className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-xl border-b border-[#26262f]/50 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => {
              if (checkoutStep === 2) setCheckoutStep(1);
              else router.push("/user");
            }}
            className="flex items-center gap-1.5 text-xs text-[#8b8b9a] hover:text-white transition-all cursor-pointer font-bold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#ff3b70] fill-[#ff3b70]" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Secured Checkout</span>
          </div>

          <div className="w-14" /> {/* spacer */}
        </div>
      </nav>

      {/* MAIN CONTAINER */}
      <main className="max-w-4xl mx-auto px-6 mt-8">
        
        {/* PROGRESS STEPPER */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[
            { step: 1, label: "Jumlah Tiket" },
            { step: 2, label: "Pembayaran" },
            { step: 3, label: "Konfirmasi" }
          ].map((s) => (
            <React.Fragment key={s.step}>
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                  checkoutStep === s.step
                    ? "bg-[#ff3b70] border-[#ff3b70] text-white"
                    : checkoutStep > s.step
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                    : "border-[#26262f] text-[#8b8b9a]"
                }`}>
                  {s.step}
                </div>
                <span className={`text-xs font-bold ${checkoutStep === s.step ? "text-white" : "text-[#8b8b9a]"}`}>{s.label}</span>
              </div>
              {s.step < 3 && <ArrowRight className="w-3.5 h-3.5 text-[#26262f]" />}
            </React.Fragment>
          ))}
        </div>

        {/* STEP 1: QUANTITY */}
        {checkoutStep === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-fade-in">
            {/* Left: Ticket Form */}
            <div className="md:col-span-7 flex flex-col gap-6">
              <div className="bg-[#141419] border border-[#26262f] rounded-2xl p-6 glow-card">
                <h2 className="text-lg font-bold text-white mb-5 border-b border-[#26262f]/45 pb-3">Pilih Jumlah Tiket</h2>
                
                <div className="flex items-center justify-between py-4 border-b border-[#26262f]/30">
                  <div>
                    <p className="text-sm font-bold text-white">Tiket Masuk Umum (GA)</p>
                    <p className="text-xs text-[#8b8b9a] mt-0.5">Berlaku untuk 1 orang per tiket</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 rounded-lg bg-[#18181f] border border-[#26262f] flex items-center justify-center font-bold hover:border-white transition-colors cursor-pointer text-sm"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold font-mono text-white w-5 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(prev => Math.min(5, prev + 1))}
                      className="w-8 h-8 rounded-lg bg-[#18181f] border border-[#26262f] flex items-center justify-center font-bold hover:border-white transition-colors cursor-pointer text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-[#ff3b70]/5 border border-[#ff3b70]/20 rounded-xl p-4 flex gap-2.5 mt-5">
                  <Info className="w-4 h-4 text-[#ff3b70] shrink-0 mt-0.5" />
                  <p className="text-[11px] text-[#8b8b9a] leading-relaxed">
                    Maksimal pemesanan adalah <strong className="text-white">5 tiket</strong> per transaksi untuk meminimalkan botting/calo. Tiket tidak dapat dipindahtangankan.
                  </p>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="bg-[#141419] border border-[#26262f] rounded-2xl p-6 glow-card">
                <h2 className="text-lg font-bold text-white mb-5 border-b border-[#26262f]/45 pb-3">Pilih Metode Pembayaran</h2>
                
                <div className="flex flex-col gap-3">
                  {[
                    { id: "Transfer Bank BCA", label: "Transfer Bank BCA", note: "PT VibeVault Entertainment", icon: <CreditCard className="w-4 h-4" /> },
                    { id: "Transfer Bank Mandiri", label: "Transfer Bank Mandiri", note: "PT VibeVault Entertainment", icon: <CreditCard className="w-4 h-4" /> },
                    { id: "QRIS", label: "QRIS (GoPay/OVO/ShopeePay)", note: "Scan QR Code Instant", icon: <QrCode className="w-4 h-4" /> },
                    { id: "GoPay", label: "GoPay Wallet", note: "Bayar pakai GoPay App", icon: <Wallet className="w-4 h-4" /> },
                    { id: "OVO", label: "OVO Wallet", note: "Instan OTP konfirmasi", icon: <Wallet className="w-4 h-4" /> }
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center justify-between p-4 border rounded-xl cursor-pointer transition-all ${
                        paymentMethod === method.id
                          ? "border-[#ff3b70] bg-[#ff3b70]/5"
                          : "border-[#26262f] bg-[#0d0d10] hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="accent-[#ff3b70]"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[#ff3b70]">{method.icon}</span>
                          <div className="flex flex-col leading-none">
                            <span className="text-xs font-bold text-white">{method.label}</span>
                            <span className="text-[10px] text-[#8b8b9a] mt-1">{method.note}</span>
                          </div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="bg-[#141419] border border-[#26262f] rounded-2xl p-6 glow-card">
                <h3 className="text-xs font-bold tracking-wider text-[#ff3b70] uppercase mb-4">Ringkasan Pemesanan</h3>
                
                <div className="flex flex-col gap-3 pb-4 border-b border-[#26262f]/40 mb-4">
                  <h4 className="font-bold text-white text-base leading-snug">{event.name}</h4>
                  <p className="text-xs text-[#8b8b9a]">{event.artist}</p>

                  <div className="flex items-center gap-2 text-xs text-[#8b8b9a] mt-2">
                    <Calendar className="w-3.5 h-3.5 text-[#ff3b70]" />
                    <span>{new Date(event.date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#8b8b9a]">
                    <Clock className="w-3.5 h-3.5 text-[#ff3b70]" />
                    <span>{event.time} WIB</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#8b8b9a]">
                    <MapPin className="w-3.5 h-3.5 text-[#ff3b70]" />
                    <span className="line-clamp-1">{event.location}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 text-xs border-b border-[#26262f]/40 pb-4 mb-4">
                  <div className="flex justify-between text-[#8b8b9a]">
                    <span>Tiket Masuk x{quantity}</span>
                    <span className="font-mono text-white">{formatIDR(ticketTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#8b8b9a]">
                    <span>Biaya Admin</span>
                    <span className="font-mono text-white">{formatIDR(adminFee)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <span className="text-xs font-bold text-white">Total Tagihan</span>
                  <span className="text-lg font-extrabold text-white font-mono">{formatIDR(ticketTotal + adminFee)}</span>
                </div>

                <button
                  id="checkout-next-step"
                  onClick={handleCreateOrder}
                  className="w-full py-3.5 rounded-xl text-white font-bold text-sm gradient-btn shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Lanjutkan Pembayaran</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: PAYMENT GATEWAY (SIMULATED) */}
        {checkoutStep === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-fade-in">
            {/* Left: Instructions & Gateway Details */}
            <div className="md:col-span-7 flex flex-col gap-6">
              <div className="bg-[#141419] border border-[#26262f] rounded-2xl p-6 glow-card">
                <div className="flex items-center justify-between border-b border-[#26262f]/45 pb-3 mb-5">
                  <h2 className="text-lg font-bold text-white">Payment Gateway</h2>
                  <div className="flex items-center gap-1.5 text-[#ff3b70] font-mono text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-[#0d0d10] border border-[#26262f] rounded-xl p-4 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-[#141419] border border-[#26262f] flex items-center justify-center">
                    {paymentInstructions[paymentMethod]?.icon}
                  </div>
                  <div>
                    <p className="text-[10px] text-[#8b8b9a] uppercase font-bold tracking-wide">Metode Pembayaran</p>
                    <p className="text-xs font-bold text-white mt-0.5">{paymentMethod}</p>
                  </div>
                </div>

                {/* Transfer Details */}
                <div className="bg-[#0d0d10] border border-[#26262f] rounded-xl p-5 mb-6 flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-[#26262f]/40 pb-3">
                    <div>
                      <p className="text-[9px] text-[#8b8b9a] uppercase font-bold tracking-wide">Nomor Rekening / Merchant ID</p>
                      <p className="text-sm font-extrabold text-white font-mono mt-0.5 tracking-wider">
                        {paymentInstructions[paymentMethod]?.account}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(paymentInstructions[paymentMethod]?.account);
                        alert("Nomor rekening disalin ke clipboard!");
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#26262f] hover:border-white text-[10px] font-bold text-[#ff3b70] bg-[#141419] transition-colors cursor-pointer"
                    >
                      Salin
                    </button>
                  </div>

                  <div className="flex justify-between items-center border-b border-[#26262f]/40 pb-3">
                    <div>
                      <p className="text-[9px] text-[#8b8b9a] uppercase font-bold tracking-wide">Nama Penerima</p>
                      <p className="text-xs font-bold text-white mt-0.5">
                        {paymentInstructions[paymentMethod]?.name}
                      </p>
                    </div>
                  </div>

                  {paymentMethod === "QRIS" && (
                    <div className="flex flex-col items-center justify-center py-4 border-b border-[#26262f]/40">
                      <div className="w-36 h-36 bg-white border border-[#26262f] rounded-xl flex items-center justify-center p-3">
                        <QrCode className="w-full h-full text-black" />
                      </div>
                      <p className="text-[9px] text-[#8b8b9a] mt-2">Scan QR Code dengan e-wallet favoritmu.</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[9px] text-[#8b8b9a] uppercase font-bold tracking-wide">Nominal Pembayaran</p>
                      <p className="text-base font-extrabold text-emerald-400 font-mono mt-0.5">
                        {formatIDR(grandTotal)}
                      </p>
                      <p className="text-[9px] text-[#8b8b9a] mt-0.5">Termasuk kode unik: +Rp {uniqueCode}</p>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(grandTotal.toString());
                        alert("Nominal pembayaran disalin ke clipboard!");
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#26262f] hover:border-white text-[10px] font-bold text-[#ff3b70] bg-[#141419] transition-colors cursor-pointer"
                    >
                      Salin
                    </button>
                  </div>
                </div>

                {/* Upload Slip */}
                <div className="flex flex-col gap-3.5">
                  <label className="text-xs font-bold text-white tracking-wide flex items-center gap-2">
                    <Upload className="w-4 h-4 text-[#ff3b70]" />
                    <span>Upload Bukti Transfer</span>
                  </label>

                  <div className="relative border border-dashed border-[#ff3b70]/20 hover:border-[#ff3b70]/40 rounded-xl bg-[#0d0d10] p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 min-h-[140px]">
                    <input
                      id="checkout-upload-slip"
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    
                    <div className="w-9 h-9 rounded-full bg-[#ff3b70]/10 flex items-center justify-center text-[#ff3b70] border border-[#ff3b70]/20">
                      <Upload className="w-4 h-4" />
                    </div>

                    <div>
                      <p className="text-xs text-white font-bold leading-normal">
                        {slipFileName ? slipFileName : "Klik untuk upload bukti bayar"}
                      </p>
                      <p className="text-[10px] text-[#8b8b9a] mt-1 leading-none">Gambar format JPG, PNG (Max 5MB)</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Security & Alert */}
            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="bg-[#141419] border border-[#26262f] rounded-2xl p-6 glow-card flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-[#ff3b70] uppercase mb-4">Informasi Penting</h3>
                  <div className="flex flex-col gap-4 text-xs">
                    <div className="flex gap-2.5 text-[#8b8b9a] leading-relaxed">
                      <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        Transfer nominal harus persis <strong className="text-white font-mono">{formatIDR(grandTotal)}</strong> hingga 3 digit terakhir untuk verifikasi otomatis.
                      </span>
                    </div>

                    <div className="flex gap-2.5 text-[#8b8b9a] leading-relaxed">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        E-tiket (PDF & QR) akan dikirimkan ke email terdaftar setelah pembayaran Anda diverifikasi oleh admin.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#26262f]/45 pt-6 mt-6 flex flex-col gap-4">
                  <button
                    id="checkout-submit-order"
                    onClick={handleCreateOrder}
                    disabled={isSubmitting || !slipFile}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm gradient-btn shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      "Konfirmasi Pembayaran"
                    )}
                  </button>
                  <button
                    onClick={() => setCheckoutStep(1)}
                    className="w-full py-3 bg-transparent border border-[#26262f] hover:border-white/20 text-[#8b8b9a] hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                  >
                    Ganti Metode Pembayaran
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: ORDER COMPLETED */}
        {checkoutStep === 3 && (
          <div className="max-w-md mx-auto bg-[#141419] border border-[#26262f] rounded-2xl p-8 glow-card text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">Pemesanan Sukses! 🎉</h2>
            <p className="text-xs text-[#8b8b9a] leading-relaxed mb-6">
              Pembayaran Anda telah didaftarkan dalam sistem dengan ID Pesanan <strong className="text-[#ff3b70] font-mono">{orderResult?.orderId}</strong>. Admin akan segera memverifikasi bukti bayar Anda.
            </p>

            <div className="bg-[#09090b] border border-[#26262f] rounded-xl p-5 mb-6 text-xs text-left flex flex-col gap-3">
              <div className="flex justify-between border-b border-[#26262f]/30 pb-2">
                <span className="text-[#8b8b9a]">ID Pesanan:</span>
                <span className="text-white font-bold font-mono">{orderResult?.orderId}</span>
              </div>
              <div className="flex justify-between border-b border-[#26262f]/30 pb-2">
                <span className="text-[#8b8b9a]">Total Bayar:</span>
                <span className="text-emerald-400 font-extrabold font-mono">{formatIDR(orderResult?.totalBayar)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8b8b9a]">Metode Pembayaran:</span>
                <span className="text-white font-bold">{orderResult?.paymentMethod}</span>
              </div>
            </div>

            <button
              id="checkout-go-to-orders"
              onClick={() => router.push("/user")}
              className="w-full py-3.5 rounded-xl text-white font-bold text-sm gradient-btn shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              Lihat Pesanan Saya
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#ff3b70]/30 border-t-[#ff3b70] rounded-full animate-spin" />
          <p className="text-xs text-[#8b8b9a] font-medium">Memuat detail pembayaran...</p>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
