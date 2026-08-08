// import React from "react";
import { ShieldCheck, RotateCcw, Headphones, Star } from "lucide-react";

const badges = [
  {
    id: 1,
    icon: ShieldCheck,
    title: "Secure Payment",
    subtitle: "100% secure payment",
  },
  {
    id: 2,
    icon: RotateCcw,
    title: "Easy Returns",
    subtitle: "30-day return policy",
  },
  {
    id: 3,
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "Dedicated parent support",
  },
  {
    id: 4,
    icon: Star,
    title: "Loved by Parents",
    subtitle: "4.8 average rating",
  },
];

function BadgeItem({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-[#7c77a2]" />
      </div>
      <div className="leading-tight">
        <p className="text-xs font-semibold text-gray-800">{title}</p>
        <p className="text-[11px] text-gray-400">{subtitle}</p>
      </div>
    </div>
  );
}

function TrustBadges() {
  return (
    <section className="w-full px-0 py-4">
      <div className="bg-indigo-500/10 shadow rounded-2xl p-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-y-4 gap-x-2">
        {badges.map((badge) => (
          <BadgeItem key={badge.id} icon={badge.icon} title={badge.title} subtitle={badge.subtitle} />
        ))}
      </div>
    </section>
  );
}

export default TrustBadges;