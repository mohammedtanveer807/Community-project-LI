"use client";

import React, { useEffect, useState } from "react";
import { Users, Activity, ShieldBan, Radio } from "lucide-react";
import { TiltCard3D } from "@/components/ui/TiltCard3D";
import { apiRequest } from "@/lib/api";

interface LiveStats {
  totalRegisteredUsers: number;
  currentlyLoggedInUsers: number;
  activeSessions: number;
  blockedUsers: number;
}

export function LiveUserStats() {
  const [stats, setStats] = useState<LiveStats>({
    totalRegisteredUsers: 0,
    currentlyLoggedInUsers: 0,
    activeSessions: 0,
    blockedUsers: 0,
  });

  useEffect(() => {
    let active = true;
    const fetchStats = () => {
      apiRequest<LiveStats>("/users/live-stats")
        .then((data) => {
          if (active && data) setStats(data);
        })
        .catch(() => {});
    };
    fetchStats();
    const id = setInterval(fetchStats, 15000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const cards = [
    {
      label: "Total Registered Users",
      value: stats.totalRegisteredUsers,
      icon: Users,
      color: "from-blue-600 to-indigo-600",
    },
    {
      label: "Currently Logged-in Users",
      value: stats.currentlyLoggedInUsers,
      icon: Radio,
      color: "from-emerald-500 to-teal-600",
    },
    {
      label: "Active Sessions",
      value: stats.activeSessions,
      icon: Activity,
      color: "from-cyan-500 to-blue-600",
    },
    {
      label: "Blocked Users",
      value: stats.blockedUsers,
      icon: ShieldBan,
      color: "from-rose-500 to-red-600",
    },
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Live User Activity
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Live
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <TiltCard3D
              key={c.label}
              maxTilt={5}
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card-3d"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    {c.label}
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {c.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} text-white flex items-center justify-center shadow-sm`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
}
