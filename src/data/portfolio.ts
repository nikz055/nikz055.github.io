// Single source of truth for the portfolio content.
// The world, the terminal and Recruiter mode all read from here.
// Synced with the résumé of December 2026.

export const GITHUB_USER = "nikz055";
const gh = (repo: string) => `https://github.com/${GITHUB_USER}/${repo}`;

export const profile = {
  name: "Nikhil Rajiv",
  handle: "nikz055",
  title: "Software Engineer · AI Engineer",
  tagline: "Curious by nature. Engineer by choice. Builder by instinct.",
  // Motivation line shown under the name on the title screen.
  motto: "Forever curious about what lies beyond the known.",
  location: "Coimbatore, India",
  // Shown as two lines: the status, then the roles.
  status: "Open to work",
  roles: "Software Engineer and AI Engineer roles",
  email: "nikhilrajiv580@gmail.com",
  links: {
    github: `https://github.com/${GITHUB_USER}`,
    linkedin: "https://www.linkedin.com/in/nikhil-rajiv/",
    leetcode: "https://leetcode.com/u/nikhilrajiv580/",
    resume: "https://drive.google.com/file/d/1xdkAR1LXBSYOex7-uUTQ4zT6XcFYSqGY/view?usp=sharing",
  },
};

export const about = {
  paragraphs: [
    "Hi, I'm Nikhil. Ever since I started building with AI, one question has stayed with me: how do we get machines to see the way we do? It's behind most of my work in computer vision and vision-language models, and more recently in small language models.",
    "The part I enjoy most is getting those models off the server and onto something small, like a phone or a Jetson board. I'd also like them to be open source, so anyone can pick them up and build on them.",
    "Next, I want to take this into robotics. A robot can't do anything useful until it understands what it sees, which is the problem I enjoy most. My background in electronics pulls me in the same direction, towards models that run on edge devices.",
  ],
  // Character-sheet attributes. Placeholder values: edit to taste.
  stats: [
    { label: "Computer Vision", value: 9 },
    { label: "Vision-Language Models", value: 9 },
    { label: "Machine Learning", value: 9 },
    { label: "Deep Learning", value: 9 },
    { label: "Small Language Models", value: 8 },
    { label: "Edge Deployment", value: 8 },
    { label: "Data Analysis", value: 8 },
    { label: "Web Development", value: 6 },
  ],
  traits: ["Computer vision", "Vision-language models", "On-device AI", "Robotics", "Open source"],
};

export const education = [
  {
    degree: "M.Tech in Artificial Intelligence",
    institution: "Amrita Vishwa Vidyapeetham, Coimbatore",
    period: "2025 – 2027 (expected)",
    details: "Machine Learning, Deep Learning, Explainable AI, Probabilistic Graphical Models.",
  },
  {
    degree: "B.Tech in Electronics and Computer Engineering",
    institution: "Amrita Vishwa Vidyapeetham, Amritapuri",
    period: "2021 – 2025",
    details: "Digital Signal Processing, Data Science, Database Management Systems.",
  },
];

export const certifications: { name: string; issuer: string; link?: string }[] = [
  { name: "Machine Learning Specialization", issuer: "Coursera", link: "https://www.coursera.org/account/accomplishments/specialization/certificate/J9A0HMG5G7CT" },
  { name: "Python Data Structures & Algorithms", issuer: "Udemy", link: "https://www.udemy.com/certificate/UC-88bae093-c74b-4530-9ad2-919451bbf684/" },
  { name: "Responsible & Safe AI Systems", issuer: "NPTEL · IIT Madras · Elite", link: "https://beta.nptel.ac.in/verify/NOC-PHBG-QPJ3-3FZ1Z" },
  { name: "Natural Language Processing", issuer: "NPTEL · IIT Kharagpur · Elite", link: "https://beta.nptel.ac.in/verify/NOC-9BYJ-0ZV5-XK6F0" },
];

export const publications = [
  {
    title: "Blockchain Approach for Real-Time Authentication in 6G Machine-to-Machine Communication",
    venue: "6G Networks and AI-Driven Cybersecurity (IGI Global)",
    year: "2025",
    link: "https://www.igi-global.com/chapter/blockchain-approach-for-real-time-authentication-in-6g-machine-to-machine-communication/360219",
  },
  {
    title: "Blockchain-based IoT Computing Services in Medical Healthcare Solutions: A Thorough Review",
    venue: "Blockchain-Based Solutions for Accessibility in Smart Cities (IGI Global)",
    year: "2024",
    link: "https://www.igi-global.com/chapter/blockchain-based-iot-computing-services-in-medical-healthcare-solutions/343360",
  },
];

export type QuestStatus = "completed" | "active";
// category drives Recruiter mode: research → shown with projects, work → Experience, leadership → Leadership.
export type QuestCategory = "research" | "work" | "leadership";
export const quests = [
  {
    kind: "Main quest",
    category: "research" as QuestCategory,
    title: "SmolEdgeVLM",
    org: "Amrita Vishwa Vidyapeetham",
    period: "Jul 2026 – Present",
    status: "active" as QuestStatus,
    objectives: [
      "Profile a SigLIP + SmolLM2 captioner on a Jetson Nano 2 GB: 70% of first-token latency is the encoder.",
      "Merge visual tokens inside the encoder (1,024 → 256) and repair them with a caption-free 0.30 M module.",
      "Cut time to first token by 42% (2.53 s → 1.46 s) while keeping 96% of COCO CIDEr.",
    ],
    reward: "−42% time to first word on a 2 GB device",
  },
  {
    kind: "Side quest",
    category: "work" as QuestCategory,
    title: "Full Stack Developer (intern)",
    org: "Auxilio Technologies (remote, Atlanta, USA)",
    period: "Feb 2024 – Jul 2024",
    status: "completed" as QuestStatus,
    objectives: [
      "Built a full-stack battery monitoring platform with Next.js, TypeScript, PostgreSQL and Tailwind CSS.",
      "Cut battery-data processing time by 80% with composite indexing, SQL aggregation and batched inserts.",
      "Shipped a CSV/Excel import pipeline, authenticated REST APIs and Recharts dashboards on Vercel.",
    ],
    reward: "Next.js · TypeScript · PostgreSQL · Tailwind",
  },
  {
    kind: "Guild quest",
    category: "leadership" as QuestCategory,
    title: "Media Team Head",
    org: "B-Rollers Media Team, Amrita Vishwa Vidyapeetham",
    period: "2024 – 2025",
    status: "completed" as QuestStatus,
    objectives: ["Led a 50+ member team covering video, photography, design and social media for campus events."],
    reward: "Leadership · 50+ member team",
  },
];

export type Rarity = "legendary" | "epic" | "rare" | "uncommon";
export const rarityColor: Record<Rarity, string> = {
  legendary: "#ffaa00",
  epic: "#c77dff",
  rare: "#55aaff",
  uncommon: "#55ff55",
};

export type Project = {
  id: string;
  title: string;
  short: string;
  rarity: Rarity;
  icon: string; // texture id from lib/textures
  period: string;
  tech: string[];
  description: string;
  stats: string[];
  links: { label: string; href: string }[];
  status?: string;
};

export const projects: Project[] = [
  {
    id: "smoledgevlm",
    title: "SmolEdgeVLM",
    short: "Low-latency image captioning on a 2 GB edge device",
    rarity: "legendary",
    icon: "diamond",
    period: "Jul 2026 – Present",
    tech: ["PyTorch", "Hugging Face", "LoRA", "Jetson Nano 2 GB"],
    description:
      "Profiling showed 70% of a SigLIP + SmolLM2 captioner's first-token latency is the vision encoder. SmolEdgeVLM merges visual tokens inside the encoder (1,024 → 256), then repairs the merged features with a 0.30 M-parameter module trained without captions.",
    stats: [
      "Time to first token: 2.53 s → 1.46 s (−42%), keeping 96% of COCO CIDEr",
      "Vision-encoder time −55 to 60% inside 4 released SmolVLM models, training only the restoration module",
      "1.011 CIDEr with LoRA against 7 compact VLMs on the Jetson, beating 6 of them",
    ],
    links: [],
  },
  {
    id: "taxsaathi",
    title: "Tax Saathi",
    short: "Offline GST invoice processing for CA firms",
    rarity: "epic",
    icon: "gold",
    period: "Dec 2026",
    tech: ["Java 21", "Spring Boot", "React", "PostgreSQL", "Ollama"],
    description:
      "Turns a month of supplier PDF invoices into a checked GST purchase register, on one computer, so client invoices are never uploaded. A 3 to 4 billion parameter model in Ollama reads each invoice. Java rules then check its answer against the PDF text and GST arithmetic, and anything that fails goes to a person.",
    stats: [
      "0 wrong GST values in invoices marked clean, across 3 local models (first benchmark, 7 real invoices)",
      "63 of 63 key fields read correctly with qwen3.5:4b",
      "291 tests, including an upload-to-Excel run in containers with no network",
    ],
    links: [
      { label: "Demo", href: "https://youtu.be/ClWYG6mvkeA" },
      { label: "GitHub", href: gh("Tax-Saathi") },
    ],
  },
  {
    id: "rishtavaani",
    title: "Rishta Vaani",
    short: "A family chat where everyone uses their own language",
    rarity: "epic",
    icon: "mailbox",
    period: "Dec 2026 – Present",
    tech: ["Python", "FastAPI", "WebSockets", "PostgreSQL", "Sarvam AI"],
    description:
      "For families where the kids speak English and the grandparents don't. Everyone talks or types in their own language and gets each message in theirs, as text and voice. Rules keep family words and respect intact, and every translation is checked for medicines, numbers and \"don't\" before it is trusted.",
    stats: [
      "52 of 60 test lines passed every check, against 26 of 60 for plain translation (lines written for the test, Hindi and English)",
      "11 languages, with voice in and voice out",
      "About ₹0.10 for a short message",
    ],
    status: "In progress",
    links: [
      { label: "Live app", href: "https://rishta-vaani.onrender.com" },
      { label: "Demo", href: "https://youtu.be/j7TcyL2UI4Q" },
      { label: "GitHub", href: gh("Rishta-Vaani") },
    ],
  },
  {
    id: "diediff",
    title: "DieDiff",
    short: "PCB defect inspection against a defect-free reference board",
    rarity: "epic",
    icon: "glass",
    period: "Dec 2026",
    tech: ["C++17", "OpenCV", "CMake"],
    description:
      "Compares a circuit board with a good one and boxes every possible defect, using classical image processing only. Aligning the board tile by tile, instead of as one image, is what lets it catch the small defects.",
    stats: [
      "Finds 97.2% of labelled defects on the 500 DeepPCB test boards, at 87.1% precision",
      "Tile alignment raised F1 from 0.864 to 0.918",
      "23 ms per board on one CPU thread",
    ],
    links: [
      { label: "Project page", href: "https://nikz055.github.io/DieDiff-Reference-Based-PCB-Defect-Inspection/" },
      { label: "GitHub", href: gh("DieDiff-Reference-Based-PCB-Defect-Inspection") },
    ],
  },
  {
    id: "battery",
    title: "Early-Life Battery Failure Prediction",
    short: "Interpretable predictive maintenance for Li-ion cells",
    rarity: "epic",
    icon: "redstone",
    period: "Aug – Sep 2026",
    tech: ["Python", "scikit-learn", "XGBoost", "SHAP", "Plotly"],
    description:
      "Flags lithium-ion cells likely to fail early from their first 50 cycles, so durability tests can stop sooner. A reproducible pipeline and Plotly dashboard over battery cycling data, with SHAP explanations and a calibrated early-warning model.",
    stats: [
      "SHAP: discharge-voltage drift is the leading early-failure signal by cycle 50",
      "False alarms 23% → 10%, missed failures 13% → 7%",
      "71% of cells classified by cycle 50: 74% less test time than full-life testing",
    ],
    links: [
      { label: "Dashboard", href: "https://nikz055.github.io/Interpretable-Hybrid-Ensemble-for-Battery-RUL-Prediction/" },
      { label: "GitHub", href: gh("Interpretable-Hybrid-Ensemble-for-Battery-RUL-Prediction") },
    ],
  },
  {
    id: "pramaan",
    title: "Pramaan",
    short: "Answers from research papers, with the figure to prove it",
    rarity: "rare",
    icon: "book",
    period: "Dec 2026",
    tech: ["Python", "Transformers", "Patram 1.5 (7B VLM)", "BM25", "IndicTrans2"],
    description:
      "Ask a question across many research papers and get the answer with the figure or table it came from. If the papers don't have the answer, it says so. Questions can be in English, Hindi or Malayalam. Built for BharatGen's Patram Innovision hackathon.",
    stats: [
      "The right figure is in the top 5 for 87% of 547 test questions, up from 73% when searching captions alone",
      "Searches 1,115 figures and tables from 118 papers",
      "Finds figures almost as well in Hindi (85%) and Malayalam (84%), tested on machine-translated questions",
    ],
    links: [
      { label: "Demo", href: "https://youtu.be/o1tAnMlXAGo" },
      { label: "GitHub", href: gh("Pramaan") },
    ],
  },
  {
    id: "pehlacall",
    title: "Pehla Call",
    short: "Turns a pile of resumes into a call list, with evidence",
    rarity: "rare",
    icon: "questboard",
    period: "Dec 2026",
    tech: ["Next.js", "TypeScript", "SQLite", "Gemini"],
    description:
      "Tells a recruiter who to call first, why, and what to ask. The model only finds evidence in each resume. Code checks that every quote is really there and decides the order, and names and personal details are hidden from the model first.",
    stats: [
      "14 of 14 sample candidates placed in the right list, five runs in a row (fictional resumes)",
      "Reads 14 resumes in 14 to 17 seconds",
      "Every verdict is backed by a quote highlighted in the resume",
    ],
    links: [
      { label: "Live app", href: "https://pehla-call.vercel.app" },
      { label: "Demo", href: "https://youtu.be/DjZY9T2cFHE" },
      { label: "GitHub", href: gh("Pehla-Call") },
    ],
  },
  {
    id: "tripagent",
    title: "Trip-Planning Agent",
    short: "An LLM trip planner whose plans are checked before you see them",
    rarity: "rare",
    icon: "iron",
    period: "Oct 2026",
    tech: ["Python", "FastAPI", "Pydantic", "Supabase", "pytest"],
    description:
      "Turns a one-sentence request into a day-by-day city itinerary with flights, a hotel, activities and travel time between stops. The model proposes the plan, and a Python state machine checks it before the traveller sees it. A plan that fails gets one repair attempt, and if problems remain it is shown as partial, with the problems listed.",
    stats: [
      "9 deterministic checks on every plan, including opening hours, travel time and budget",
      "Every flight, hotel and place must trace back to a stored search result",
      "Survives restarts: idempotent actions and one planning run per trip, enforced in Postgres",
    ],
    links: [{ label: "GitHub", href: gh("Trip-Planning-Agent") }],
  },
  {
    id: "medanomnet",
    title: "MedAnomNet",
    short: "Anomaly-aware medical image classifier",
    rarity: "rare",
    icon: "emerald",
    period: "Feb – May 2025",
    tech: ["PyTorch", "OpenCV", "ResNet50", "Autoencoders"],
    description:
      "A hybrid model: ResNet50 with a CNN head for disease classification, plus an SSIM-based autoencoder for anomaly detection, trained on MRI, CT and X-ray scans.",
    stats: ["95.25% accuracy", "Only 234 K parameters", "Lightweight and explainable"],
    links: [],
  },
  {
    id: "tracefix",
    title: "TraceFix",
    short: "An agent that finds the root cause of failures in a payment system",
    rarity: "uncommon",
    icon: "lantern",
    period: "Dec 2026 – Present",
    tech: ["Java 21", "Spring Boot", "PostgreSQL", "OpenTelemetry", "Docker"],
    description:
      "Faults are injected into a demo payment platform on purpose, so every incident has a known cause to measure the agent against. The platform is built. The agent that investigates it comes next.",
    stats: [
      "Five services process simulated payments, and each request is traced through all of them",
      "A repeated request never charges twice; the database enforces it",
    ],
    status: "In progress",
    links: [{ label: "GitHub", href: gh("TraceFix") }],
  },
];

export const skills = [
  { group: "Languages", items: ["Python", "SQL", "JavaScript", "TypeScript"] },
  { group: "Machine learning", items: ["PyTorch", "TensorFlow", "Keras", "scikit-learn", "XGBoost", "Hugging Face"] },
  { group: "Data & visualisation", items: ["Pandas", "NumPy", "Plotly", "Matplotlib", "SHAP", "Statistics"] },
  { group: "Model optimisation", items: ["SLMs", "VLMs", "LoRA", "Efficient inference", "Jetson Nano"] },
  { group: "Web", items: ["React", "Next.js", "Tailwind CSS", "PostgreSQL"] },
];

// Crafting recipes: two ingredients → a result, each tied to real work.
export const recipes = [
  { a: "SigLIP", b: "LoRA", result: "Edge captioner", note: "SmolEdgeVLM" },
  { a: "XGBoost", b: "SHAP", result: "Early warning", note: "Battery failure prediction" },
  { a: "Next.js", b: "PostgreSQL", result: "Battery platform", note: "Auxilio internship" },
  { a: "ResNet50", b: "Autoencoder", result: "MedAnomNet", note: "Classifier + anomaly detector" },
  { a: "Pandas", b: "Plotly", result: "Dashboard", note: "Battery cycling analysis" },
];

// Static fallback; the Mine tries to refresh these live.
export const leetcodeFallback = { solved: 46, easy: 23, medium: 15, hard: 8 };

export type StationId =
  | "spawn"
  | "about"
  | "library"
  | "quests"
  | "vault"
  | "crafting"
  | "mine"
  | "mailbox";

export const stations: { id: StationId; label: string; sign: string; blurb: string }[] = [
  { id: "spawn", label: "Spawn", sign: "SPAWN", blurb: "Start here" },
  { id: "about", label: "Character sheet", sign: "ABOUT", blurb: "Who I am" },
  { id: "library", label: "Library", sign: "LIBRARY", blurb: "Education, publications, certificates" },
  { id: "quests", label: "Quest board", sign: "QUESTS", blurb: "Experience" },
  { id: "vault", label: "Treasure vault", sign: "VAULT", blurb: "Projects" },
  { id: "crafting", label: "Crafting table", sign: "SKILLS", blurb: "Skills" },
  { id: "mine", label: "Mine", sign: "MINE", blurb: "LeetCode + mini-game" },
  { id: "mailbox", label: "Mailbox", sign: "CONTACT", blurb: "Get in touch" },
];
