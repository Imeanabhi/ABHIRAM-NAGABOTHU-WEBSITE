// Every fact on the site lives here. Sources: the résumé in /public and the
// public repositories at github.com/Imeanabhi.

export const links = {
  email: "abhi.nagabothu@gmail.com",
  github: "https://github.com/Imeanabhi",
  linkedin: "https://www.linkedin.com/in/abhiram-n-b8026a257/",
  resume: "/Abhiram-Nagabothu-Resume.pdf",
  nirmaan: "https://drive.google.com/drive/folders/1v3rpaCDM6uxFJBSRRFUr7FCCdzJJaMB4",
};

// Colour worlds defined in app/globals.css.
export type Tone = "night" | "navy" | "cobalt" | "steel" | "paper" | "hot";

type Job = {
  role: string;
  company: string;
  place: string;
  dates: string;
  tone: Tone;
  figure: { value: string; label: string };
  points: string[];
};

export const jobs: Job[] = [
  {
    role: "Software Engineer",
    company: "Societe Generale Global Solution Centre",
    place: "Bengaluru",
    dates: "Sept 2026 - Present",
    tone: "hot",
    figure: { value: "Current role", label: "APIs, batch processes and Kubernetes" },
    points: [
      "I build REST APIs and high-throughput Java Spring Boot batch processes that connect systems across several teams.",
      "I also run the Kubernetes deployments, watch them through Kibana, and handle technical support.",
    ],
  },
  {
    role: "Software Intern",
    company: "Societe Generale Global Solution Centre",
    place: "Bengaluru",
    dates: "Jan 2026 - Jul 2026",
    tone: "navy",
    figure: { value: "Millions", label: "of investor entities migrated" },
    points: [
      "Built Spring Boot batch processes that migrated payload data for millions of investor entities, so a legacy dashboard could be fully decommissioned.",
    ],
  },
  {
    role: "Automation Summer Intern",
    company: "Foxsense Innovation",
    place: "Coimbatore",
    dates: "May 2025 - Jul 2025",
    tone: "paper",
    figure: { value: "10+ hours", label: "saved every week by one Slack bot" },
    points: [
      "Shark, a Slack bot for MongoDB Atlas IP whitelisting and access, saved over 10 hours a week.",
      "Rhino, a Slack bot that schedules release cycles through Google Calendar, cut coordination time by 40%.",
      "The wider automation tools were adopted by 200+ employees and cut effort by nearly 30% across several internal processes.",
    ],
  },
  {
    role: "Software Development Intern",
    company: "Cognix",
    place: "Pilani",
    dates: "May 2024 - Jul 2024",
    tone: "steel",
    figure: { value: "70%", label: "fewer data entry errors" },
    points: [
      "Built a React and Django hospital portal for managing doctors and patients. Data entry errors fell by 70% and manual effort by 50%.",
    ],
  },
  {
    role: "Web Development Intern",
    company: "Foxsense Innovation",
    place: "Coimbatore",
    dates: "May 2024 - Jun 2024",
    tone: "cobalt",
    figure: { value: "React", label: "plus JavaScript, HTML and CSS" },
    points: ["Built a high-fidelity React clone of the VigilNow security platform, replicating its core functionality and interactive interface."],
  },
];

export const categories = ["AI", "Systems", "Web and data"] as const;
export type Category = (typeof categories)[number];

// Each key is a drawing in components/Artwork.tsx.
export type Art =
  | "smooth" | "diff" | "tokens" | "port" | "chess" | "timetable" | "tree"
  | "database" | "pulse" | "regression" | "settle" | "loop";

export type Project = {
  name: string;
  category: Category;
  summary: string;
  tech: string;
  tone: Tone;
  art: Art;
  repo?: string;
};

export const projects: Project[] = [
  {
    name: "AI Humanizer",
    tone: "cobalt",
    art: "smooth",
    category: "AI",
    summary:
      "Rewrites stiff drafts so they sound natural, and is built to keep the facts unchanged. Runs on a local model by default, so the text stays on your computer.",
    tech: "TypeScript, Next.js, Ollama",
    repo: "AI-Humanizer",
  },
  {
    name: "AI PR Architect",
    tone: "steel",
    art: "diff",
    category: "AI",
    summary:
      "A prototype Chrome extension that adds a button to GitHub pull requests and drafts the description from the diff using Llama 3.",
    tech: "JavaScript, React, Express",
    repo: "Ai-PR-Architect",
  },
  {
    name: "GPT-2 data pipeline",
    tone: "paper",
    art: "tokens",
    category: "AI",
    summary:
      "Tokenizers, sliding-window data loaders, embeddings and positional encodings, a self-initiated project on how GPT-2 is fed its training text.",
    tech: "Python, PyTorch, tiktoken",
  },
  {
    name: "Port management scheduler",
    tone: "navy",
    art: "port",
    category: "Systems",
    summary:
      "Schedules incoming, outgoing and emergency ships across docks and cranes. Processes talk through shared memory and message queues.",
    tech: "C, System V IPC",
    repo: "Port-Management-OS",
  },
  {
    name: "Chess engine",
    tone: "steel",
    art: "chess",
    category: "Systems",
    summary: "A two-player desktop game where every piece knows its own moves, with check and checkmate detection.",
    tech: "Java, Swing",
    repo: "ChessEngine",
  },
  {
    name: "Timetable builder",
    tone: "cobalt",
    art: "timetable",
    category: "Systems",
    summary: "Manages classrooms, instructors and courses, then generates a timetable with an automatic scheduler.",
    tech: "Java, Swing",
    repo: "OOPS-Timetable-Builder",
  },
  {
    name: "DSA collection",
    tone: "navy",
    art: "tree",
    category: "Systems",
    summary: "141 solved problems, heaviest on graphs, dynamic programming and recursion.",
    tech: "C++",
    repo: "DSA-COMPLETE",
  },
  {
    name: "Rental and smartphone systems",
    tone: "paper",
    art: "database",
    category: "Web and data",
    summary:
      "Two full-stack database apps with dashboards and stored procedures. Together they handled 500+ records and cut manual entry by 60%.",
    tech: "Python, Flask, MySQL",
  },
  {
    name: "Hospital portal frontend",
    tone: "steel",
    art: "pulse",
    category: "Web and data",
    summary: "The React side of the hospital portal: login, plus adding and editing doctors and patients.",
    tech: "JavaScript, React",
    repo: "Chest_xray-Abhi_Frontend",
  },
  {
    name: "Machine learning mini projects",
    tone: "cobalt",
    art: "regression",
    category: "Web and data",
    summary:
      "Data cleaning, visualisation, classification and regression on real datasets, reaching accuracies up to 92%.",
    tech: "Python, scikit-learn, Pandas",
    repo: "ML-Data-Exploration",
  },
];

export const research: { title: string; tone: Tone; art: Art; dates: string; body: string; url: string }[] = [
  {
    title: "Quantum heat engines",
    tone: "cobalt",
    art: "settle",
    dates: "Jan 2024 - Jun 2024",
    body: "I derived the Lindblad master equation and modelled two-level and two-qubit systems interacting with their surroundings. The results confirmed that the steady state doesn't depend on where the system began, but depends strongly on the environment.",
    url: "https://drive.google.com/drive/folders/1HTVhzJA_1o_LlR-khu3HpnrJ9Sk7rvpJ",
  },
  {
    title: "Loop of Henle",
    tone: "steel",
    art: "loop",
    dates: "Aug 2024 - Apr 2025",
    body: "I contributed to a study modelling the Loop of Henle, the part of the kidney that helps concentrate urine. I reviewed kidney-on-chip platforms and simulated solute transport in artificial dialyzers with a 2D COMSOL model, looking at membrane tortuosity, flow rate and fibre geometry.",
    url: "https://drive.google.com/drive/folders/1Bq4OrVvz_lv8K7RJmZDPRmIszfOpHZWU",
  },
];

export const education = [
  {
    school: "BITS Pilani, Hyderabad Campus",
    detail: "BE in Electronics and Communication Engineering, with a minor in Computing and Intelligence",
    dates: "2022 - 2026",
    score: "8.8",
    unit: "GPA out of 10",
  },
  {
    school: "Narayana E-Techno School, Kushaiguda",
    detail: "Classes 11 and 12, Hyderabad",
    dates: "2020 - 2022",
    score: "93%",
    unit: "Percentage",
  },
  {
    school: "Narayana School, Kukatpally",
    detail: "Class 10, Hyderabad",
    dates: "2020",
    score: "10",
    unit: "GPA out of 10",
  },
];

export const skills = [
  { group: "Languages", items: "C, C++, Java, JavaScript, Python, SQL" },
  { group: "Web", items: "React, Node.js, Spring Boot, HTML, CSS" },
  { group: "Data", items: "MongoDB, Postgres, MySQL, PyTorch, scikit-learn" },
  { group: "DevOps", items: "Kubernetes, Jenkins, GitHub Actions, Kibana, Bitbucket" },
];

export const coursework =
  "Machine learning, artificial intelligence, data structures and algorithms, operating systems, databases, object-oriented programming, digital signal processing, communication systems and networks, microprocessors and interfacing, probability and statistics.";

export const nirmaan = [
  { name: "IGNITE", body: "Mentorship and career guidance for underprivileged young people." },
  { name: "MANTHAN", body: "A conference where student NGO chapters worked through real social development cases." },
  { name: "Parishkar", body: "Teaching and mentoring the children of the campus's non-teaching staff." },
];
