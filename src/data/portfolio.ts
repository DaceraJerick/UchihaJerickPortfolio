export const techStack = [
  {
    category: "Frontend",
    items: ["JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Tailwind CSS", "Vite"],
  },
  {
    category: "Mobile",
    items: ["React Native", "Expo"],
  },
  {
    category: "Backend",
    items: [
      "Node.js",
      "Supabase",
      "Edge Functions",
      "PostgreSQL",
      "Row Level Security",
      "Firebase",
      "MySQL",
      "Express.js",
      "PHP",
      "Electron",
    ],
  },
  {
    category: "Web Development",
    items: ["NestJS", "FastAPI", "Laravel", "OAuth", "AWS Lambda", "MongoDB"],
  },
  {
    category: "CMS & No-Code",
    items: ["WordPress", "Strapi", "Bubble", "Webflow", "Microsoft Power Platform", "n8n"],
  },
  {
    category: "AI & Machine Learning",
    items: ["OpenAI", "Anthropic", "Claude", "Groq (LLM API)", "AI chatbot integration"],
  },
  {
    category: "Developer Tools",
    items: [
      "Git",
      "GitHub",
      "GitLab",
      "PyCharm",
      "Discord",
      "Antigravity IDE",
      "Cursor",
      "Claude Code",
      "Codex",
      "VS Code",
      "ESLint",
      "Prettier",
      "Webpack",
      "CI/CD",
    ],
  },
  {
    category: "What I can do",
    items: ["Build and ship a full app with AI-assisted tools (mobile + desktop + database)"],
  },
] as const;

export const certifications = [
  {
    title: "AI Fluency: Framework and Foundations",
    issuer: "Claude Academy",
    url: "https://academy.claude.com/verify/9598cb07a4c4da57378ea3a6c9fe1ff3",
    code: "9598cb07a4c4da57378ea3a6c9fe1ff3",
  },
  {
    title: "Claude Platform 101",
    issuer: "Claude Academy",
    url: "https://academy.claude.com/verify/f27a572ef543909e0c98c93912cedadd",
    code: "f27a572ef543909e0c98c93912cedadd",
  },
  {
    title: "Introduction to Claude Tag",
    issuer: "Claude Academy",
    url: "https://academy.claude.com/verify/30b561b32ecc0a7a84fa37665bb7d304",
    code: "30b561b32ecc0a7a84fa37665bb7d304",
  },
  {
    title: "Claude Code 101",
    issuer: "Claude Academy",
    url: "https://academy.claude.com/verify/eb62a533bbc464faeaac240e0ef381fb",
    code: "eb62a533bbc464faeaac240e0ef381fb",
  },
  {
    title: "Claude 101",
    issuer: "Skilljar",
    url: "https://verify.skilljar.com/c/fisc5ew97jvz",
    code: "fisc5ew97jvz",
  },
  {
    title: "Claude Code in Action",
    issuer: "Skilljar",
    url: "https://verify.skilljar.com/c/b2yin7enbfkw",
    code: "b2yin7enbfkw",
  },
  {
    title: "AI Fluency: Framework & Foundations",
    issuer: "Skilljar",
    url: "https://verify.skilljar.com/c/gn66udk5cutn",
    code: "gn66udk5cutn",
  },
] as const;

export interface Project {
  /** URL part of the project page: /projects/<slug> */
  slug: string;
  title: string;
  description: string;
  status: string;
  tags: readonly string[];
  /** Live site link. */
  url?: string;
  /** Short line shown in the detail view, e.g. what kind of project it is. */
  type?: string;
  defense?: string;
  features?: readonly string[];
  /** Download link for an Android build. */
  buildUrl?: string;
  buildNote?: string;
  /** Screenshots: files in public/projects/. The first one is also the card banner. */
  images?: readonly string[];
  /** Demo videos: files in public/projects/videos/, each with a poster image there. */
  videos?: readonly {
    title: string;
    file: string;
    poster: string;
    orientation: "portrait" | "landscape";
    /** Short line shown on the picker, e.g. who the app is for. */
    summary?: string;
    /** Length shown on the picker, e.g. "3:09". */
    duration?: string;
  }[];
  /** Case-study sections on the project page. Each one is shown only when it is filled in. */
  category?: string;
  role?: string;
  period?: string;
  problem?: string;
  solution?: string;
  contributions?: readonly { tag: string; text: string }[];
}

export const projects: readonly Project[] = [
  {
    slug: "boardease",
    title: "BoardEase",
    category: "Web app",
    description:
      "A live full-stack web app for streamlined boarding house and rental management — built and shipped end-to-end.",
    status: "Live",
    tags: ["React", "Supabase", "Tailwind"],
    url: "https://board-ease-fawn.vercel.app/",
  },
  {
    slug: "mysocorro",
    title: "MySocorro",
    category: "Mobile + desktop app",
    role: "Lead developer",
    period: "January – October 2026",
    description:
      "An AI-powered tourism, ferry and community app for the Municipality of Socorro, Surigao del Norte (Bucas Grande Island), with an ISLA chatbot and a desktop admin app for LGU staff.",
    status: "Capstone",
    type: "Mobile app + desktop admin app · BSIT capstone, NEMSU Cantilan Campus",
    defense: "October 29, 2026",
    features: [
      "Tourist and resident accounts with email OTP",
      "Tourism content and ferry information",
      "ISLA, an AI chatbot",
      "Business and ferry owners are residents with extra screens",
      "Chat with businesses",
      "Map on business pages",
      "Home search",
      "Desktop app for the System Administrator and LGU staff (Municipal Tourism Office, MDRRMO, Office of the Municipal Mayor), with permissions enforced in the database",
    ],
    tags: [
      "React Native",
      "Expo",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Row Level Security",
      "Edge Functions",
      "Electron",
      "Vite",
      "React",
      "PayMongo (test mode)",
      "Brevo SMTP",
      "Groq (ISLA chatbot)",
      "EAS Update",
    ],
    buildUrl:
      "https://expo.dev/accounts/uchihajerick/projects/MySocorro/builds/35061835-6cd5-4203-b611-3e563351364a",
    buildNote: "Build link may expire.",
    images: ["mysocorro-home-dark.png", "mysocorro-home-light.png"],
    videos: [
      {
        title: "Mobile app",
        file: "mysocorro-mobile-demo.mp4",
        poster: "mysocorro-mobile-demo.jpg",
        orientation: "landscape",
        summary: "For tourists and residents: explore, ferry booking and the ISLA chatbot",
        duration: "3:09",
      },
      {
        title: "Desktop admin app",
        file: "mysocorro-desktop-demo.mp4",
        poster: "mysocorro-desktop-demo.jpg",
        orientation: "landscape",
        summary: "For LGU staff: tourism office, ferry operations and system admin",
        duration: "2:41",
      },
    ],
    problem:
      "Tourists and residents of Bucas Grande Island need one place for tourism spots, ferry information and local businesses, and the LGU offices need a way to manage that information.",
    solution:
      "A mobile app for tourists and residents, with an AI chatbot that answers questions, plus a desktop admin app where the System Administrator and LGU offices manage the content, each with its own permissions.",
    contributions: [
      { tag: "Mobile", text: "Built the Android app with React Native, Expo and TypeScript." },
      {
        tag: "Desktop",
        text: "Built the desktop admin app for LGU staff with Electron, Vite and React.",
      },
      {
        tag: "Database",
        text: "Set up Supabase: PostgreSQL, Auth, Storage, Edge Functions and Row Level Security permissions for each user group.",
      },
      { tag: "AI", text: "Added ISLA, an AI chatbot powered by the Groq LLM API." },
      {
        tag: "Integrations",
        text: "Added email OTP with Brevo SMTP and PayMongo payments in test mode.",
      },
    ],
  },
  {
    slug: "candental",
    title: "CanDENTAL",
    category: "Web app",
    description:
      "A web-based AI dental health assessment and appointment system for patients and dentists in Cantilan, Surigao del Sur, now serving Uriarte Family Dentistry and GJ Pejero Dental Clinic.",
    status: "Live",
    type: "Web app · AI dental health assessment and appointment system",
    url: "https://candental.vercel.app/",
    images: ["candental-home.jpg"],
    videos: [
      {
        title: "CanDENTAL demo",
        file: "candental-demo.mp4",
        poster: "candental-demo.jpg",
        orientation: "landscape",
        summary: "Booking, AI oral health check, walk-in QR queue and clinic records",
        duration: "3:59",
      },
    ],
    tags: [
      "React",
      "TypeScript",
      "Vite",
      "Supabase",
      "PostgreSQL",
      "Row Level Security",
      "Supabase Realtime",
      "Edge Functions",
      "Google Gemini API",
      "RAG",
      "PayMongo (test mode)",
      "Brevo",
      "Vercel",
    ],
    problem:
      "Patients had to travel or call to book without knowing if a slot was free, which caused long waits and double bookings. Walk-in and booked patients were handled separately, records were on paper or scattered, patients didn't know if their dental problem was urgent, and there was no easy way to follow up multi-visit treatments or collect payments and feedback.",
    solution:
      "One web app for appointments, patient records and a simple AI oral health check. Patients book online and pay a down payment, walk-ins check in with a QR code into the same queue, and dentists manage the schedule, notes and follow-ups in one place. Built with the Agile model and evaluated with ISO/IEC 25010 by dentists and patients.",
    features: [
      "Browse clinics on a map and book a dentist, date and time, with overlapping times blocked automatically",
      "Online down payment (PayMongo, test mode) and refunds that follow each clinic's policy",
      "In-app and email notifications (Brevo)",
      "AI oral health assessment: describe symptoms and upload a mouth photo, get general advice from Google Gemini",
      "Dentist-approved content (RAG) keeps AI answers on topic, and a rule-based step suggests visit now, book, or follow care advice",
      "Advice only, not a diagnosis: the dentist reviews every AI result",
      "QR code check-in for walk-ins, in one unified queue with booked patients",
      "Dentist and receptionist dashboard: queue, schedule, clinical notes, follow-ups and multi-visit treatments",
      "Receipts, clinic information, messages, patient feedback and practice insights",
    ],
  },
  {
    slug: "edutrack",
    title: "EduTrack",
    category: "Web app",
    description:
      "An education tracking platform that helps students and teachers monitor academic progress and stay organized.",
    status: "Live",
    tags: ["React", "Vercel", "Tailwind"],
    url: "https://edutrack-bay.vercel.app/",
  },
];

export const recommendations = [
  {
    content:
      "Jerick is the one we rely on when it comes to coding. He helps the team understand the system and makes sure our project works properly. He’s easy to work with and very responsible.",
    author: "Classmate",
  },
  {
    content:
      "During our project, Jerick handled most of the development and made sure everything was functional. He listens to suggestions and improves the system step by step.",
    author: "Project Teammate",
  },
  {
    content: "A dedicated student developer who builds functional and user-friendly systems.",
    author: "Student Developer",
  },
  {
    content:
      "Jerick is always willing to learn new technologies and apply them in his projects. His passion for development is clear in his work.",
    author: "Classmate",
  },
] as const;
