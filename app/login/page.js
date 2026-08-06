"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Info,
  Users,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [activeRole, setActiveRole] = useState("user"); // "user" | "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");

    if (!email || !password) {
      setAuthError("Email dan password wajib diisi.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Login gagal. Coba lagi.");
        setIsLoading(false);
        return;
      }

      // Store user info in localStorage
      localStorage.setItem("ep_user", JSON.stringify(data.user));

      // Redirect based on role
      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/user");
      }
    } catch {
      // Fallback: mock login if server not running
      if (email === "admin@electricpulse.com" && password === "admin123") {
        const adminUser = { id: "admin1", email, name: "Admin User", role: "admin" };
        localStorage.setItem("ep_user", JSON.stringify(adminUser));
        router.push("/admin");
      } else if (email === "user@electricpulse.com" && password === "user123") {
        const regularUser = { id: "user1", email, name: "Budi Santoso", role: "user" };
        localStorage.setItem("ep_user", JSON.stringify(regularUser));
        router.push("/user");
      } else {
        setAuthError("Email atau Password salah. Pastikan server backend berjalan.");
      }
    }

    setIsLoading(false);
  };

  const fillDemoCredentials = (role) => {
    if (role === "admin") {
      setEmail("admin@electricpulse.com");
      setPassword("admin123");
      setActiveRole("admin");
    } else {
      setEmail("user@electricpulse.com");
      setPassword("user123");
      setActiveRole("user");
    }
    setAuthError("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-[#ededed] px-4 font-sans relative overflow-hidden">
      {/* Decorative Glowing Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[#ff3b70] opacity-[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#8b5cf6] opacity-[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-[#06b6d4] opacity-[0.03] rounded-full blur-[80px] pointer-events-none" />

      {/* Logo */}
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#ff3b70] to-[#8b5cf6] flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(255,59,112,0.3)]" style={{animation: "pulse 3s ease-in-out infinite"}}>
          <Zap className="w-8 h-8 text-white fill-white" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          <span className="gradient-text">Electric Pulse</span>
        </h1>
        <p className="text-xs text-[#8b8b9a] tracking-widest mt-1.5 uppercase font-medium">
          Concert Ticket Platform
        </p>
      </div>

      {/* Role Tabs */}
      <div className="w-full max-w-[420px] mb-4">
        <div className="flex bg-[#141419] border border-[#26262f] rounded-2xl p-1.5 gap-1.5">
          <button
            onClick={() => fillDemoCredentials("user")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeRole === "user"
                ? "bg-gradient-to-r from-[#ff3b70] to-[#a855f7] text-white shadow-lg shadow-[#ff3b70]/20"
                : "text-[#8b8b9a] hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Login sebagai User
          </button>
          <button
            onClick={() => fillDemoCredentials("admin")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeRole === "admin"
                ? "bg-gradient-to-r from-[#ff3b70] to-[#a855f7] text-white shadow-lg shadow-[#ff3b70]/20"
                : "text-[#8b8b9a] hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Login sebagai Admin
          </button>
        </div>
      </div>

      {/* Login Box */}
      <div className="w-full max-w-[420px] bg-[#141419] border border-[#26262f] rounded-2xl p-8 glow-card transition-all duration-300 hover:border-[#ff3b70]/20">
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {authError && (
            <div className="bg-[#ff3b70]/10 border border-[#ff3b70]/30 text-[#ff3b70] text-xs px-4 py-3 rounded-xl flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Email field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="login-email"
                type="email"
                className="w-full bg-[#18181f] border border-[#26262f] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/50 transition-all font-mono"
                placeholder={activeRole === "admin" ? "admin@electricpulse.com" : "user@electricpulse.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-wider text-[#8b8b9a] font-bold uppercase">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8b9a]" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className="w-full bg-[#18181f] border border-[#26262f] rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-[#50505f] focus:outline-none focus:border-[#ff3b70]/50 transition-all font-mono"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          {/* Submit Button */}
          <button
            id="login-submit"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl text-white font-semibold text-sm gradient-btn shadow-lg shadow-[#ff3b70]/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Masuk...
              </>
            ) : (
              `Masuk sebagai ${activeRole === "admin" ? "Admin" : "User"}`
            )}
          </button>
        </form>

        {/* Register link */}
        <div className="mt-6 text-center text-xs text-[#8b8b9a]">
          Belum punya akun?{" "}
          <a
            href="/register"
            className="text-[#ff3b70] hover:text-[#ff5c8a] font-semibold transition-colors"
          >
            Daftar di sini
          </a>
        </div>

        {/* Demo credentials hint */}
        <div className="mt-5 p-3 bg-[#09090b] border border-[#26262f]/60 rounded-xl">
          <p className="text-[9px] text-[#8b8b9a] font-bold uppercase tracking-wider mb-2">Demo Credentials</p>
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => fillDemoCredentials("user")}
              className="text-left text-[10px] text-[#8b8b9a] hover:text-white transition-colors font-mono cursor-pointer"
            >
              👤 User: user@electricpulse.com / user123
            </button>
            <button
              onClick={() => fillDemoCredentials("admin")}
              className="text-left text-[10px] text-[#8b8b9a] hover:text-white transition-colors font-mono cursor-pointer"
            >
              🛡️ Admin: admin@electricpulse.com / admin123
            </button>
          </div>
        </div>
      </div>

      {/* Secure Notice */}
      <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-[#8b8b9a] font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Secure Platform — Electric Pulse 2026</span>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-[10px] text-[#50505f] font-medium flex flex-col gap-2">
        <span>&copy; 2026 VibeVault Entertainment Group. All rights reserved.</span>
      </div>
    </div>
  );
}
