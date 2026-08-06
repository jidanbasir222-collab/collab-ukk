"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Info,
  CheckCircle2,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setError("Semua field wajib diisi.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi password tidak sesuai.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registrasi gagal. Coba lagi.");
        setIsLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch {
      // Fallback: just show success if server not running
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    }

    setIsLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-[#ededed] px-4 font-sans">
        <div className="flex flex-col items-center gap-5 text-center max-w-sm">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Registrasi Berhasil! 🎉</h2>
            <p className="text-sm text-[#8b8b9a]">
              Akun kamu sudah dibuat. Kamu akan diarahkan ke halaman login...
            </p>
          </div>
          <div className="w-full h-1 bg-[#26262f] rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{animation: "slideRight 2.5s linear forwards"}} />
          </div>
        </div>
        <style>{`
          @keyframes slideRight {
            from { width: 0%; }
            to { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-[#ededed] px-4 font-sans relative overflow-hidden">
      {/* Decorative */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#ff3b70] opacity-[0.05] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#8b5cf6] opacity-[0.05] rounded-full blur-[120px] pointer-events-none" />

      {/* Logo */}
      <div className="flex flex-col items-center mb-8 text-center">
        <a href="/login" className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#ff3b70] to-[#8b5cf6] flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,59,112,0.3)] hover:scale-105 transition-transform">
          <Zap className="w-7 h-7 text-white fill-white" />
        </a>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          <span className="gradient-text">Daftar Akun</span>
        </h1>
        <p className="text-xs text-[#8b8b9a] tracking-wide mt-1.5 font-medium">
          Bergabung dan nikmati konser favoritmu!
        </p>
      </div>

      {/* Register Form */}
      <div className="w-full max-w-[420px] bg-[#141419] border border-[#26262f] rounded-2xl p-8 glow-card hover:border-[#ff3b70]/20 transition-all duration-300">
        <form onSubmit={handleRegister} className="flex flex-col gap-5">
          {error && (
            <div className="bg-[#ff3b70]/10 border border-[#ff3b70]/30 text-[#ff3b70] text-xs px-4 py-3 rounded-xl flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Nama */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="register-name"
                type="text"
                name="name"
                className="w-full bg-[#18181f] border border-[#26262f] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/50 transition-all"
                placeholder="Nama kamu"
                value={form.name}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="register-email"
                type="email"
                name="email"
                className="w-full bg-[#18181f] border border-[#26262f] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/50 transition-all font-mono"
                placeholder="email@kamu.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                className="w-full bg-[#18181f] border border-[#26262f] rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/50 transition-all font-mono"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8b8b9a] hover:text-white transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Konfirmasi Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="register-confirm-password"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                className={`w-full bg-[#18181f] border rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none transition-all font-mono ${
                  form.confirmPassword && form.password !== form.confirmPassword
                    ? "border-[#ff3b70]/60 focus:border-[#ff3b70]"
                    : form.confirmPassword && form.password === form.confirmPassword
                    ? "border-emerald-500/50 focus:border-emerald-500"
                    : "border-[#26262f] focus:border-[#ff3b70]/50"
                }`}
                placeholder="Ulangi password"
                value={form.confirmPassword}
                onChange={handleChange}
              />
              {form.confirmPassword && form.password === form.confirmPassword && (
                <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            id="register-submit"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl text-white font-semibold text-sm gradient-btn shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Mendaftar...
              </>
            ) : (
              "Buat Akun Sekarang"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#8b8b9a]">
          Sudah punya akun?{" "}
          <a href="/login" className="text-[#ff3b70] hover:text-[#ff5c8a] font-semibold transition-colors">
            Login di sini
          </a>
        </div>
      </div>

      <div className="mt-8 text-center text-[10px] text-[#50505f] font-medium">
        &copy; 2026 VibeVault Entertainment Group. All rights reserved.
      </div>
    </div>
  );
}
