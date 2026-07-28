"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  Trophy,
  Target,
  BarChart3,
  Shield,
  Zap,
  Star,
  Check,
  ArrowRight,
  Menu,
  X,
  Globe,
  TrendingUp,
  Award,
} from "lucide-react";
import { useState } from "react";
import { NAV_ITEMS, PRICING_PLANS, SPORTS } from "@/lib/constants";

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const FEATURES = [
  {
    icon: Users,
    title: "Professional Networking",
    description:
      "Connect with athletes, coaches, scouts, and sports professionals from around the world.",
  },
  {
    icon: Target,
    title: "Talent Discovery",
    description:
      "Advanced search and filtering to find the right talent or the right opportunity.",
  },
  {
    icon: Trophy,
    title: "Tournament Management",
    description:
      "Create, manage, and promote tournaments with built-in registration and tracking.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Track your profile views, connection growth, and engagement with powerful analytics.",
  },
  {
    icon: Shield,
    title: "Verified Profiles",
    description:
      "Trust and authenticity with verified badges for professional athletes and organizations.",
  },
  {
    icon: Zap,
    title: "Real-time Updates",
    description:
      "Stay informed with instant notifications for connections, messages, and opportunities.",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Professional Soccer Player",
    quote:
      "Athletica helped me connect with scouts from top European leagues. Within months, I had multiple offers to consider.",
    rating: 5,
  },
  {
    name: "Marcus Thompson",
    role: "Head Coach, State University",
    quote:
      "The talent scouting tools are incredible. I can filter by sport, position, stats, and find exactly the athletes my program needs.",
    rating: 5,
  },
  {
    name: "David Rodriguez",
    role: "Sports Agent",
    quote:
      "Managing my roster of athletes has never been easier. The analytics and networking features are game-changing.",
    rating: 5,
  },
];

const STATS = [
  { value: "50K+", label: "Active Athletes" },
  { value: "10K+", label: "Coaches & Scouts" },
  { value: "5K+", label: "Tournaments Hosted" },
  { value: "120+", label: "Countries Represented" },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">Athletica</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/sign-in"
              className="px-4 py-2 text-sm font-medium text-foreground hover:text-accent transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="px-4 py-2 text-sm font-medium text-white gradient-bg rounded-lg hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden glass-strong border-t border-border">
          <div className="px-4 py-4 space-y-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Link
                href="/sign-in"
                className="px-4 py-2 text-sm font-medium text-foreground text-center"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="px-4 py-2 text-sm font-medium text-white gradient-bg rounded-lg text-center"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 px-4 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.12)_0%,_transparent_60%)]" />
      <div className="absolute top-20 left-1/4 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-purple/5 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium glass border border-border text-accent">
              <Globe className="w-3 h-3" />
              The Global Sports Network
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            Where Sports{" "}
            <span className="gradient-text">Professionals</span>
            <br />
            Connect & Grow
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            The premier networking platform for athletes, coaches, scouts, and
            sports professionals. Build your career, discover talent, and shape
            the future of sports.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-medium text-white gradient-bg rounded-xl hover:opacity-90 transition-opacity glow-sm"
            >
              Start Free Today
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-medium text-foreground glass rounded-xl hover:bg-card-hover transition-colors border border-border"
            >
              Explore Features
            </Link>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          >
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold gradient-text">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center mb-16"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            Everything You Need to{" "}
            <span className="gradient-text">Succeed</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            Powerful tools designed for every role in the sports industry.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {FEATURES.map((feature) => (
            <motion.div
              key={feature.title}
              variants={fadeInUp}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-accent/30 transition-all duration-300 hover:glow-sm"
            >
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function SportsSection() {
  return (
    <section id="sports" className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center mb-16"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            Covering <span className="gradient-text">Every Sport</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            From mainstream to niche, Athletica supports professionals across
            all disciplines.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto"
        >
          {SPORTS.map((sport) => (
            <motion.span
              key={sport}
              variants={fadeInUp}
              className="px-4 py-2 rounded-full text-sm font-medium glass border border-border text-muted-foreground hover:text-foreground hover:border-accent/30 transition-all cursor-default"
            >
              {sport}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center mb-16"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            Plans for <span className="gradient-text">Every Level</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            Whether you&apos;re just starting out or running an organization,
            we have the right plan.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
        >
          {PRICING_PLANS.map((plan) => (
            <motion.div
              key={plan.id}
              variants={fadeInUp}
              className={`relative p-6 rounded-2xl border transition-all duration-300 ${
                plan.highlighted
                  ? "bg-card border-accent/50 glow scale-[1.02]"
                  : "bg-card border-border hover:border-border-light"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 text-xs font-medium text-white gradient-bg rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-bold">
                    ${plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    /{plan.interval}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/sign-up"
                className={`block w-full text-center py-2.5 rounded-lg text-sm font-medium transition-all ${
                  plan.highlighted
                    ? "text-white gradient-bg hover:opacity-90"
                    : "text-foreground glass border border-border hover:bg-card-hover"
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center mb-16"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            Trusted by <span className="gradient-text">Professionals</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            See what athletes, coaches, and scouts are saying about Athletica.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-3 gap-6"
        >
          {TESTIMONIALS.map((testimonial) => (
            <motion.div
              key={testimonial.name}
              variants={fadeInUp}
              className="p-6 rounded-2xl bg-card border border-border hover:border-border-light transition-all"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-warning text-warning"
                  />
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div>
                <div className="font-medium text-sm">{testimonial.name}</div>
                <div className="text-xs text-muted-foreground">
                  {testimonial.role}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="relative p-12 sm:p-16 rounded-3xl text-center overflow-hidden"
        >
          <div className="absolute inset-0 gradient-bg opacity-10" />
          <div className="absolute inset-0 border border-accent/20 rounded-3xl" />
          <div className="relative">
            <motion.div variants={fadeInUp}>
              <Award className="w-12 h-12 text-accent mx-auto mb-6" />
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl font-bold mb-4"
            >
              Ready to Elevate Your{" "}
              <span className="gradient-text">Sports Career</span>?
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-muted-foreground text-lg max-w-xl mx-auto mb-8"
            >
              Join thousands of sports professionals already using Athletica to
              connect, grow, and succeed.
            </motion.p>
            <motion.div variants={fadeInUp}>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-medium text-white gradient-bg rounded-xl hover:opacity-90 transition-opacity glow"
              >
                Join Athletica Today
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">Athletica</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The premier networking platform for sports professionals worldwide.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2">
              {["Features", "Pricing", "Tournaments", "Search"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${item.toLowerCase()}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4">Company</h4>
            <ul className="space-y-2">
              {["About", "Blog", "Careers", "Contact"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${item.toLowerCase()}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4">Legal</h4>
            <ul className="space-y-2">
              {["Privacy Policy", "Terms of Service", "Cookie Policy"].map(
                (item) => (
                  <li key={item}>
                    <Link
                      href="/legal"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Athletica. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="w-3 h-3" />
            Built for the future of sports
          </div>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <SportsSection />
        <PricingSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
