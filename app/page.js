"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    const stored = localStorage.getItem("ep_user");
    if (stored) {
      try {
        const user = JSON.parse(stored);
        if (user.role === "admin") {
          router.replace("/admin");
          return;
        } else if (user.role === "user") {
          router.replace("/user");
          return;
        }
      } catch {
        localStorage.removeItem("ep_user");
      }
    }
    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#ff3b70]/30 border-t-[#ff3b70] rounded-full animate-spin" />
        <p className="text-xs text-[#8b8b9a] font-medium">Memuat Electric Pulse...</p>
      </div>
    </div>
  );
}
