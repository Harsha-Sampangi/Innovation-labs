// Innovation Labs — Application Constants

export const APP_NAME = "Innovation Labs";
export const APP_SUBTITLE = "Powered by Student Hub";
export const APP_TAGLINE = "Learn. Build. Launch.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Navigation links
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

// Project categories
export const PROJECT_CATEGORIES = [
  { value: "ai_ml", label: "AI / Machine Learning" },
  { value: "web_development", label: "Web Development" },
  { value: "mobile_development", label: "Mobile Development" },
  { value: "iot", label: "IoT (Internet of Things)" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "other", label: "Other (Specify)" },
] as const;

// Project types
export const PROJECT_TYPES = [
  {
    value: "mini_project",
    label: "Mini Project",
    description: "Short-term project, typically 2-4 weeks",
    icon: "Zap",
  },
  {
    value: "major_project",
    label: "Major Project",
    description: "Full-scale final year project, 4-12 weeks",
    icon: "Rocket",
  },
  {
    value: "hackathon_project",
    label: "Hackathon Project",
    description: "Quick prototype for competition, 1-2 weeks",
    icon: "Timer",
  },
  {
    value: "custom_solution",
    label: "Custom Solution",
    description: "Tailored solution with custom requirements",
    icon: "Settings",
  },
] as const;

// Project statuses for display
export const PROJECT_STATUS_CONFIG = {
  requirement_received: { label: "Requirement Received", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  consultation: { label: "Consultation", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  quotation_sent: { label: "Quotation Sent", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  negotiation: { label: "Negotiation", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  planning: { label: "Planning", color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400" },
  development: { label: "Development", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" },
  testing: { label: "Testing", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  documentation: { label: "Documentation", color: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400" },
  delivery: { label: "Delivery", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
} as const;

// Lead statuses
export const LEAD_STATUS_CONFIG = {
  requirement_received: { label: "Requirement Received", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  consultation_scheduled: { label: "Consultation Scheduled", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  quotation_sent: { label: "Quotation Sent", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  negotiation: { label: "Negotiation", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
} as const;

// Payment statuses
export const PAYMENT_STATUS_CONFIG = {
  pending: { label: "Pending", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  paid: { label: "Paid", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  overdue: { label: "Overdue", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  refunded: { label: "Refunded", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
} as const;

// Milestone templates (default 8 milestones)
export const DEFAULT_MILESTONES = [
  { title: "Requirement Received", order: 1 },
  { title: "Consultation Completed", order: 2 },
  { title: "Quotation Approved", order: 3 },
  { title: "Advance Received", order: 4 },
  { title: "Development", order: 5 },
  { title: "Testing", order: 6 },
  { title: "Documentation", order: 7 },
  { title: "Delivery", order: 8 },
] as const;

// Featured projects (hardcoded showcase)
export const FEATURED_PROJECTS = [
  {
    id: "1",
    title: "AI Resume Analyzer",
    category: "ai_ml",
    categoryLabel: "AI / ML",
    description:
      "Intelligent resume parsing and scoring system using NLP to analyze and rank resumes against job descriptions with real-time feedback.",
    techStack: ["Python", "NLP", "Flask", "React"],
    image: "/brand/projects/ai-resume.jpg",
    gradient: "from-blue-600 to-violet-600",
  },
  {
    id: "2",
    title: "Deepfake Detection System",
    category: "ai_ml",
    categoryLabel: "AI / ML",
    description:
      "Advanced deep learning model to detect manipulated images and videos using CNN architectures with 95%+ accuracy.",
    techStack: ["CNN", "TensorFlow", "OpenCV", "Python"],
    image: "/brand/projects/deepfake.jpg",
    gradient: "from-violet-600 to-purple-600",
  },
  {
    id: "3",
    title: "Smart Attendance System",
    category: "iot",
    categoryLabel: "IoT",
    description:
      "IoT-based attendance tracking using RFID and face recognition with real-time dashboard and automated report generation.",
    techStack: ["Arduino", "RFID", "React", "Node.js"],
    image: "/brand/projects/attendance.jpg",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: "4",
    title: "Hospital Management System",
    category: "web_development",
    categoryLabel: "Web",
    description:
      "Full-stack hospital management with patient records, appointment scheduling, billing, pharmacy, and lab management modules.",
    techStack: ["React", "Node.js", "MongoDB", "Express"],
    image: "/brand/projects/hospital.jpg",
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    id: "5",
    title: "Interview Platform",
    category: "web_development",
    categoryLabel: "Web",
    description:
      "AI-powered mock interview platform with video conferencing, real-time transcription, and intelligent feedback generation.",
    techStack: ["Next.js", "WebRTC", "AI", "PostgreSQL"],
    image: "/brand/projects/interview.jpg",
    gradient: "from-amber-600 to-orange-600",
  },
  {
    id: "6",
    title: "E-Commerce Platform",
    category: "web_development",
    categoryLabel: "Web",
    description:
      "Modern e-commerce solution with product catalog, cart management, secure payments, order tracking, and admin dashboard.",
    techStack: ["React", "Stripe", "PostgreSQL", "Node.js"],
    image: "/brand/projects/ecommerce.jpg",
    gradient: "from-pink-600 to-rose-600",
  },
] as const;

// Testimonials
export const TESTIMONIALS = [
  {
    id: "1",
    quote:
      "Innovation Labs delivered my AI project ahead of schedule. The quality of code and documentation exceeded my expectations. Highly recommended for engineering students!",
    name: "Rohit M.",
    college: "VTU, Bangalore",
    rating: 5,
  },
  {
    id: "2",
    quote:
      "The workspace made it so easy to track my project progress. I could see every milestone being completed in real-time. The team was incredibly responsive.",
    name: "Sneha K.",
    college: "JNTU, Hyderabad",
    rating: 5,
  },
  {
    id: "3",
    quote:
      "Best project solution provider I've worked with. The IEEE-format documentation was top-notch and my guide was impressed. Got full marks in the viva!",
    name: "Arjun P.",
    college: "Anna University, Chennai",
    rating: 4.5,
  },
  {
    id: "4",
    quote:
      "From concept to deployment, they handled everything professionally. My IoT project was complex but the team managed it brilliantly. Worth every rupee!",
    name: "Meera S.",
    college: "Mumbai University",
    rating: 5,
  },
] as const;

// Social links
export const SOCIAL_LINKS = {
  instagram: "https://instagram.com/innovationlabs",
  linkedin: "https://linkedin.com/company/innovationlabs",
  youtube: "https://youtube.com/@innovationlabs",
  whatsapp: "https://wa.me/919876543210",
} as const;

// Company info
export const COMPANY_INFO = {
  email: "hello@innovationlabs.in",
  phone: "+91 98765 43210",
  location: "Bangalore, Karnataka, India",
} as const;

// Team expertise areas
export const EXPERTISE_AREAS = [
  { value: "ai_ml", label: "AI / Machine Learning" },
  { value: "web_development", label: "Web Development" },
  { value: "mobile_development", label: "Mobile Development" },
  { value: "iot", label: "IoT" },
  { value: "cybersecurity", label: "Cybersecurity" },
] as const;
