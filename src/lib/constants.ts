export const APP_NAME = "Athletica";
export const APP_DESCRIPTION = "The Sports Network";

export const ROLES = [
  { value: "ATHLETE", label: "Athlete", icon: "Trophy", description: "Showcase your talent and connect with scouts and coaches" },
  { value: "COACH", label: "Coach", icon: "Dumbbell", description: "Find talent and grow your coaching network" },
  { value: "SCOUT", label: "Scout", icon: "Search", description: "Discover the next generation of sports talent" },
  { value: "TOURNAMENT_ORGANIZER", label: "Tournament Organizer", icon: "Calendar", description: "Organize events and manage tournaments" },
] as const;

export const SPORTS = [
  "Football", "Basketball", "Baseball", "Soccer", "Tennis", "Golf",
  "Swimming", "Athletics", "Cricket", "Rugby", "Hockey", "Boxing",
  "MMA", "Volleyball", "Cycling", "Fencing", "Rowing", "Wrestling",
  "Gymnastics", "Skiing", "Surfing", "Table Tennis", "Badminton",
  "Handball", "Water Polo", "Lacrosse", "Esports",
] as const;

export const POSITIONS: Record<string, string[]> = {
  Football: ["Quarterback", "Running Back", "Wide Receiver", "Tight End", "Offensive Line", "Defensive Line", "Linebacker", "Cornerback", "Safety", "Kicker", "Punter"],
  Basketball: ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"],
  Soccer: ["Goalkeeper", "Defender", "Midfielder", "Forward", "Striker"],
  Baseball: ["Pitcher", "Catcher", "First Base", "Second Base", "Third Base", "Shortstop", "Outfield"],
  Tennis: ["Singles", "Doubles"],
  Cricket: ["Batsman", "Bowler", "All-rounder", "Wicket-keeper"],
  Hockey: ["Center", "Winger", "Defenseman", "Goaltender"],
  Volleyball: ["Setter", "Outside Hitter", "Middle Blocker", "Libero", "Opposite"],
};

export const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "VOLUNTEER", label: "Volunteer" },
] as const;

export const JOB_CATEGORIES = [
  { value: "COACHING", label: "Coaching" },
  { value: "SCOUTING", label: "Scouting" },
  { value: "MEDICAL", label: "Medical" },
  { value: "MEDIA", label: "Media" },
  { value: "MANAGEMENT", label: "Management" },
  { value: "TRAINING", label: "Training" },
  { value: "FACILITY", label: "Facility" },
] as const;

export const POST_TYPES = [
  { value: "TEXT", label: "Text" },
  { value: "IMAGE", label: "Image" },
  { value: "VIDEO", label: "Video" },
  { value: "POLL", label: "Poll" },
  { value: "ACHIEVEMENT", label: "Achievement" },
  { value: "JOB_SHARE", label: "Job Share" },
] as const;

export const NOTIFICATION_TYPES = [
  { value: "CONNECTION_REQUEST", label: "Connection Request" },
  { value: "CONNECTION_ACCEPTED", label: "Connection Accepted" },
  { value: "POST_LIKE", label: "Post Like" },
  { value: "POST_COMMENT", label: "Post Comment" },
  { value: "MESSAGE", label: "Message" },
  { value: "JOB_APPLICATION", label: "Job Application" },
  { value: "JOB_UPDATE", label: "Job Update" },
  { value: "MENTION", label: "Mention" },
  { value: "SYSTEM", label: "System" },
] as const;

export const CONNECTION_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "DECLINED", label: "Declined" },
  { value: "BLOCKED", label: "Blocked" },
] as const;

export const AVAILABILITY_OPTIONS = [
  { value: "OPEN_TO_WORK", label: "Open to Work" },
  { value: "OPEN_TO_CONNECT", label: "Open to Connect" },
  { value: "NOT_AVAILABLE", label: "Not Available" },
] as const;

export const SIDEBAR_NAV_ITEMS = [
  { label: "Feed", href: "/feed", icon: "Home" },
  { label: "My Network", href: "/network", icon: "Users" },
  { label: "Tournaments", href: "/tournaments", icon: "Trophy" },
  { label: "Jobs", href: "/jobs", icon: "Briefcase" },
  { label: "Messaging", href: "/messages", icon: "MessageSquare" },
  { label: "Notifications", href: "/notifications", icon: "Bell" },
  { label: "Search", href: "/search", icon: "Search" },
] as const;

export const SCOUT_NAV_ITEMS = [
  { label: "Feed", href: "/feed", icon: "Home" },
  { label: "Scout Dashboard", href: "/scout", icon: "Radar" },
  { label: "My Network", href: "/network", icon: "Users" },
  { label: "Tournaments", href: "/tournaments", icon: "Trophy" },
  { label: "Jobs", href: "/jobs", icon: "Briefcase" },
  { label: "Messaging", href: "/messages", icon: "MessageSquare" },
  { label: "Notifications", href: "/notifications", icon: "Bell" },
  { label: "Search", href: "/search", icon: "Search" },
] as const;

export const COACH_NAV_ITEMS = [
  { label: "Feed", href: "/feed", icon: "Home" },
  { label: "My Network", href: "/network", icon: "Users" },
  { label: "Tournaments", href: "/tournaments", icon: "Trophy" },
  { label: "Jobs", href: "/jobs", icon: "Briefcase" },
  { label: "Messaging", href: "/messages", icon: "MessageSquare" },
  { label: "Notifications", href: "/notifications", icon: "Bell" },
  { label: "Search", href: "/search", icon: "Search" },
] as const;

export const ORGANIZER_NAV_ITEMS = [
  { label: "Feed", href: "/feed", icon: "Home" },
  { label: "My Tournaments", href: "/tournaments/mine", icon: "Trophy" },
  { label: "My Network", href: "/network", icon: "Users" },
  { label: "Jobs", href: "/jobs", icon: "Briefcase" },
  { label: "Messaging", href: "/messages", icon: "MessageSquare" },
  { label: "Notifications", href: "/notifications", icon: "Bell" },
  { label: "Search", href: "/search", icon: "Search" },
] as const;

export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif",
] as const;

export const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    description: "Get started with the basics",
    features: ["Basic profile", "Connect with others", "Browse tournaments", "5 posts per month"],
    highlighted: false,
  },
  {
    id: "athlete_pro",
    name: "Athlete Pro",
    price: 199,
    period: "month",
    currency: "\u20B9",
    description: "Boost your athletic career",
    features: ["Blue verified badge", "Unlimited posts", "Highlight videos", "QR code profile", "Advanced analytics", "Priority support"],
    highlighted: true,
  },
  {
    id: "coach_pro",
    name: "Coach Pro",
    price: 299,
    period: "month",
    currency: "\u20B9",
    description: "Grow your coaching network",
    features: ["Coach verification badge", "Player analytics", "Advanced scouting tools", "Resume builder", "Priority support"],
    highlighted: false,
  },
  {
    id: "scout_pro",
    name: "Scout Pro",
    price: 499,
    period: "month",
    currency: "\u20B9",
    description: "Discover elite talent",
    features: ["Advanced filters", "Detailed athlete stats", "Export scouting reports", "Talent rankings", "Priority support"],
    highlighted: false,
  },
  {
    id: "organizer_pro",
    name: "Organizer Pro",
    price: 799,
    period: "month",
    currency: "\u20B9",
    description: "Run world-class tournaments",
    features: ["Unlimited tournaments", "Custom branding", "Participant management", "Analytics dashboard", "Priority support"],
    highlighted: false,
  },
] as const;

export const TESTIMONIALS = [
  { name: "Sarah Chen", role: "Professional Tennis Player", content: "Athletica transformed how I connect with coaches and scouts. I landed my current training program through a connection made here.", avatar: "SC" },
  { name: "Marcus Johnson", role: "NCAA Basketball Scout", content: "The advanced filtering and athlete profiles save me hours of work. I've discovered three future stars this season alone.", avatar: "MJ" },
  { name: "Elena Rodriguez", role: "Soccer Coach, FC Barcelona Academy", content: "The platform's tournament management tools are incredible. Organizing regional competitions has never been easier.", avatar: "ER" },
  { name: "David Kim", role: "Swimming Coach", content: "I found my entire coaching staff through Athletica. The networking capabilities for sports professionals are unmatched.", avatar: "DK" },
  { name: "Priya Sharma", role: "Cricket Player, India U-19", content: "From highlight videos to QR codes on my business cards, Athletica gives me everything I need to showcase my talent.", avatar: "PS" },
  { name: "James Wilson", role: "Tournament Organizer", content: "Managing multiple tournaments used to be a nightmare. Athletica's organizer tools streamlined everything beautifully.", avatar: "JW" },
];

export const NAV_ITEMS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export const PRICING_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    interval: "month",
    description: "Get started with the basics.",
    features: ["Basic profile creation", "Connect with others", "Browse tournaments", "5 posts per month"],
    highlighted: false,
    cta: "Get Started",
  },
  {
    id: "athlete-pro",
    name: "Athlete Pro",
    price: 199,
    interval: "month",
    description: "Boost your athletic career.",
    features: ["Blue verified badge", "Unlimited posts", "Highlight videos", "QR code profile", "Advanced analytics"],
    highlighted: true,
    cta: "Start Pro Trial",
  },
  {
    id: "coach-pro",
    name: "Coach Pro",
    price: 299,
    interval: "month",
    description: "Grow your coaching network.",
    features: ["Coach verification badge", "Player analytics", "Advanced scouting tools", "Resume builder"],
    highlighted: false,
    cta: "Start Coach Trial",
  },
  {
    id: "scout-pro",
    name: "Scout Pro",
    price: 499,
    interval: "month",
    description: "Discover elite talent.",
    features: ["Advanced filters", "Detailed athlete stats", "Export scouting reports", "Talent rankings"],
    highlighted: false,
    cta: "Start Scout Trial",
  },
  {
    id: "organizer-pro",
    name: "Organizer Pro",
    price: 799,
    interval: "month",
    description: "Run world-class tournaments.",
    features: ["Unlimited tournaments", "Custom branding", "Participant management", "Analytics dashboard"],
    highlighted: false,
    cta: "Start Organizer Trial",
  },
];

export const FAQ_ITEMS = [
  { question: "What is Athletica?", answer: "Athletica is a professional networking platform exclusively for the sports ecosystem. It connects athletes, coaches, scouts, and tournament organizers in one powerful platform." },
  { question: "Who can join Athletica?", answer: "Any sports professional can join - athletes at all levels, coaches, scouts, and tournament organizers. Whether you're just starting or you're a seasoned pro, Athletica is for you." },
  { question: "Is Athletica free to use?", answer: "Yes! Athletica offers a generous free tier that includes basic profiles, connections, and tournament browsing. We also offer Pro plans for enhanced features." },
  { question: "How do verified badges work?", answer: "Verified badges are available with Pro subscriptions. Athlete Pro subscribers receive a blue verified badge that adds credibility to their profile." },
  { question: "Can I organize tournaments on Athletica?", answer: "Yes! Tournament Organizers can create, manage, and promote tournaments directly on the platform. Pro organizers get access to advanced tools and analytics." },
  { question: "How does the QR code feature work?", answer: "Every athlete profile automatically generates a unique QR code. You can share it on business cards, social media, or anywhere else to instantly direct people to your profile." },
];
