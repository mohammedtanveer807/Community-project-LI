"use client";

import React from "react";
import { Users } from "lucide-react";
import { TiltCard3D } from "@/components/ui/TiltCard3D";

const TEAM_MEMBERS = [
  { name: "Mohammed Tanveer", usn: "1HM25CR049" },
  { name: "Mohammed Thouqeer", usn: "1HM25CR045" },
  { name: "Faizan Khan F", usn: "1HM25CR023" },
  { name: "Gurumurty Y", usn: "1HM25CR024" },
];

export function TeamSection() {
  return (
    <section id="our-team" className="py-16 lg:py-20 max-w-7xl mx-auto px-5 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-blue-100 shadow-sm text-xs font-bold uppercase tracking-widest text-blue-700 mb-3">
          <Users className="w-3.5 h-3.5 text-blue-500" />
          INNOVEXA
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Our Team
        </h2>
        <p className="text-slate-600 mt-2">
          Development Team — INNOVEXA
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TEAM_MEMBERS.map((member) => (
          <TiltCard3D
            key={member.usn}
            maxTilt={7}
            className="bg-white rounded-3xl p-7 border border-slate-100 shadow-card-3d text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4 shadow-md">
              {member.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
            <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
            <p className="text-xs font-semibold text-blue-600 mt-1.5 tracking-wide">
              USN: {member.usn}
            </p>
          </TiltCard3D>
        ))}
      </div>
    </section>
  );
}
