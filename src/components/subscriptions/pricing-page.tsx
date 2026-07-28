"use client";

import { useState } from "react";
import {
  Check,
  CreditCard,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    description: "Get started with basic features",
    features: [
      "Basic profile creation",
      "Connect with up to 50 professionals",
      "10 posts per month",
      "Basic search and discovery",
      "Community feed access",
    ],
    cta: "Current Plan",
    ctaDisabled: true,
  },
  {
    id: "athlete-pro",
    name: "Athlete Pro",
    price: 199,
    description: "For athletes serious about their career",
    popular: true,
    features: [
      "Everything in Free",
      "Blue verified badge",
      "Advanced analytics dashboard",
      "Priority visibility in search",
      "Unlimited connections",
      "Unlimited posts",
      "Highlight video uploads",
      "QR code profile sharing",
    ],
    cta: "Upgrade to Athlete Pro",
    ctaDisabled: false,
  },
  {
    id: "coach-pro",
    name: "Coach Pro",
    price: 299,
    description: "Full suite of tools for coaches",
    features: [
      "Everything in Athlete Pro",
      "Athlete management tools",
      "Session scheduling",
      "Certification showcase",
      "Player comparison analytics",
      "Team management features",
      "Bulk messaging",
      "Export player reports",
    ],
    cta: "Upgrade to Coach Pro",
    ctaDisabled: false,
  },
  {
    id: "scout-pro",
    name: "Scout Pro",
    price: 499,
    description: "Advanced scouting and recruitment",
    features: [
      "Everything in Coach Pro",
      "Advanced athlete filters",
      "Talent reports generation",
      "Direct messaging to athletes",
      "Saved athlete boards",
      "Demographic & performance filters",
      "API access for data integration",
      "Dedicated account manager",
    ],
    cta: "Upgrade to Scout Pro",
    ctaDisabled: false,
  },
  {
    id: "organizer-pro",
    name: "Organizer Pro",
    price: 799,
    description: "Complete tournament management",
    features: [
      "Everything in Scout Pro",
      "Unlimited tournament creation",
      "Tournament analytics dashboard",
      "Sponsor management tools",
      "Participant communication",
      "Custom branding options",
      "Revenue tracking",
      "Priority support with SLA",
    ],
    cta: "Upgrade to Organizer Pro",
    ctaDisabled: false,
  },
];

const FAQ = [
  {
    q: "Can I switch plans at any time?",
    a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any payments.",
  },
  {
    q: "Is there a free trial for paid plans?",
    a: "All paid plans come with a 14-day free trial. No credit card required to start.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, debit cards, and UPI payments. All transactions are secure and encrypted.",
  },
  {
    q: "Can I cancel my subscription?",
    a: "Absolutely. You can cancel anytime from your settings page. Your plan will remain active until the end of the billing period.",
  },
  {
    q: "Are there discounts for annual billing?",
    a: "Yes! Save 20% when you choose annual billing on any paid plan.",
  },
];

export function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      <div className="text-center space-y-4">
        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
          <CreditCard className="h-3 w-3 mr-1" />
          Pricing
        </Badge>
        <h1 className="text-4xl sm:text-5xl font-bold">
          Choose Your{" "}
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Plan
          </span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Unlock premium features to accelerate your sports career. All plans
          include: Basic networking, Mobile app access, Email support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={`relative bg-gray-900 border-gray-800 p-6 flex flex-col ${
              plan.popular ? "border-blue-500/50 glow-sm" : ""
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 px-3">
                  Most Popular
                </Badge>
              </div>
            )}

            <div className="space-y-4 flex-1">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {plan.name}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {plan.description}
                </p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-white">
                  {plan.price === 0 ? "Free" : `₹${plan.price}`}
                </span>
                {plan.price > 0 && (
                  <span className="text-sm text-gray-400">/month</span>
                )}
              </div>

              <ul className="space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              disabled={plan.ctaDisabled}
              className={`w-full mt-6 ${
                plan.popular
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  : plan.ctaDisabled
                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-gray-800 hover:bg-gray-700 text-white border border-gray-700"
              }`}
            >
              {plan.cta}
            </Button>
          </Card>
        ))}
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-white text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ.map((item, idx) => (
            <Card
              key={idx}
              className="bg-gray-900 border-gray-800 overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="text-sm font-medium text-white pr-4">
                  {item.q}
                </span>
                {openFaq === idx ? (
                  <ChevronUp className="h-4 w-4 text-gray-400 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5">
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
