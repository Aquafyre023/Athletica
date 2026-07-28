"use client";

import { motion } from "framer-motion";
import {
  UserCheck,
  Search,
  Calendar,
  QrCode,
  Award,
  MessageCircle,
} from "lucide-react";

const features = [
  {
    icon: UserCheck,
    title: "Rich Athlete Profiles",
    description:
      "Showcase your achievements, highlight videos, certifications, and social links. Generate unique QR codes for instant profile sharing.",
  },
  {
    icon: Search,
    title: "Advanced Scout Tools",
    description:
      "Search and filter athletes by sport, position, location, and experience. Save athletes and build your talent pipeline.",
  },
  {
    icon: Calendar,
    title: "Tournament Management",
    description:
      "Create and manage tournaments with registration, prize pools, and participant tracking. Browse and join competitions.",
  },
  {
    icon: QrCode,
    title: "QR Code Profiles",
    description:
      "Every athlete gets a unique QR code that opens their profile instantly. Share it on business cards or social media.",
  },
  {
    icon: Award,
    title: "Professional Networking",
    description:
      "Connect with athletes, coaches, scouts, and organizers. Build meaningful relationships in the sports industry.",
  },
  {
    icon: MessageCircle,
    title: "Direct Messaging",
    description:
      "Communicate directly with connections through built-in messaging. Discuss opportunities and collaborations.",
  },
];

export function LandingFeatures() {
  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0 mesh-gradient opacity-50" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Everything You Need to{" "}
              <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools designed specifically for sports professionals to
              connect, grow, and achieve their goals.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="group p-6 rounded-2xl bg-card border border-border card-hover"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
