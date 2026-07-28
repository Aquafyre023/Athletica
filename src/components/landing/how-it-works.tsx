"use client";

import { motion } from "framer-motion";
import { UserPlus, Search, Trophy, Rocket } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Profile",
    description:
      "Sign up and build your professional sports profile. Add your achievements, highlight videos, and certifications.",
  },
  {
    icon: Search,
    step: "02",
    title: "Discover & Connect",
    description:
      "Search for athletes, coaches, and scouts. Send connection requests and grow your professional network.",
  },
  {
    icon: Trophy,
    step: "03",
    title: "Join Tournaments",
    description:
      "Browse upcoming tournaments, register for competitions, and showcase your skills on the big stage.",
  },
  {
    icon: Rocket,
    step: "04",
    title: "Advance Your Career",
    description:
      "Get discovered by scouts, land coaching opportunities, and take your sports career to the next level.",
  },
];

export function LandingHowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              How <span className="gradient-text">Athletica</span> Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started in four simple steps and begin your journey to sports
              excellence.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative text-center"
            >
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-px bg-border" />
              )}

              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-6">
                <step.icon className="h-8 w-8 text-primary" />
                <span className="absolute -top-2 -right-2 w-7 h-7 gradient-bg rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {step.step}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
