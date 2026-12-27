"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { TeamSection } from "@/components/team/TeamSection";
import { LiveUserStats } from "@/components/dashboard/LiveUserStats";

export default function TeamPage() {
  return (
    <AppShell title="Our Team — INNOVEXA" subtitle="Development team and live user activity">
      <LiveUserStats />
      <TeamSection />
    </AppShell>
  );
}
