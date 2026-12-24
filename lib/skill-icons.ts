// Icons for skill badges and project stacks, keyed by the English names
// (French skill names are mapped back by position, see
// components/skills/Skills.tsx). An icon picked in the admin (the `icon`
// columns) wins over these maps; they are the defaults and the catalog. Icons are decoration only: they never
// replace a name. Safe to import on the client: no icon data here, only ids
// of symbols in the sprite (lib/skill-icon-symbols.ts).

/** Served path of the icon sprite (app/(en)/skill-icons.svg/route.ts). */
export const ICON_SPRITE = "/skill-icons.svg";

/** Lucide icon shown in each skill group's header. */
export type GroupIcon =
  | "code" | "brain" | "data-engineering" | "smartphone" | "globe" | "database"
  | "cpu" | "cloud" | "wrench" | "monitor" | "palette";

export const GROUP_ICONS: Record<string, GroupIcon> = {
  Programming: "code",
  "Data Science & AI": "brain",
  "Data Engineering & Big Data": "data-engineering",
  Mobile: "smartphone",
  "Web & Backend": "globe",
  Databases: "database",
  "Embedded & IoT": "cpu",
  "Cloud & DevOps": "cloud",
  "Tools & Methods": "wrench",
  Systems: "monitor",
  Design: "palette",
};

/** Lucide icon of each soft skill (English name), in components/skills/SoftSkills.tsx. */
export type SoftIcon = "puzzle" | "users" | "shuffle" | "hourglass" | "lightbulb" | "book" | "messages";

export const SOFT_ICONS: Record<string, SoftIcon> = {
  "Problem solving": "puzzle",
  Teamwork: "users",
  Adaptability: "shuffle",
  "Time management": "hourglass",
  Creativity: "lightbulb",
  "Self-learning": "book",
  "Customer communication": "messages",
};

/**
 * Name -> sprite symbol id. Official logos first: Simple Icons (plain slug),
 * then Devicon ("dv-") for the ones Simple Icons removed. Skills with no
 * single logo get a Lucide icon ("lu-") that says what they are.
 */
export const TECH_ICONS: Record<string, string> = {
  // Programming
  Python: "python",
  R: "r",
  SQL: "lu-table-2",
  Dart: "dart",
  Kotlin: "kotlin",
  Java: "dv-java",
  C: "c",
  // Data Science & AI
  Pandas: "pandas",
  NumPy: "numpy",
  "Scikit-learn": "scikitlearn",
  TensorFlow: "tensorflow",
  Keras: "keras",
  PyTorch: "pytorch",
  OpenCV: "opencv",
  Matplotlib: "dv-matplotlib",
  "Power BI": "lu-chart-column-big",
  "Machine Learning": "lu-brain-cog",
  "Deep Learning": "lu-layers",
  NLP: "lu-message-square-text",
  "Computer Vision": "lu-scan-eye",
  // Data Engineering & Big Data
  "Apache Spark": "apachespark",
  NoSQL: "lu-braces",
  "Parallel & Distributed Computing": "lu-network",
  // Mobile
  Flutter: "flutter",
  "Android Studio": "androidstudio",
  Firebase: "firebase",
  Supabase: "supabase",
  "flutter_bloc / Cubit": "lu-boxes",
  // Web & Backend
  Django: "django",
  "Django REST": "django",
  "REST APIs": "lu-webhook",
  // Databases
  MySQL: "mysql",
  PostgreSQL: "postgresql",
  "SQL Server": "dv-sqlserver",
  SQLite: "sqlite",
  // Embedded & IoT
  Arduino: "arduino",
  ESP32: "espressif",
  "Raspberry Pi": "raspberrypi",
  VHDL: "lu-circuit-board",
  // Cloud & DevOps
  Docker: "docker",
  Kubernetes: "kubernetes",
  Containerization: "lu-container",
  Deployment: "lu-rocket",
  Railway: "railway",
  Heroku: "dv-heroku",
  // Tools & Methods
  Git: "git",
  GitHub: "github",
  "Agile / Scrum": "lu-iteration-cw",
  UML: "lu-workflow",
  Postman: "postman",
  "Jupyter Notebook": "jupyter",
  "Microsoft Office": "lu-file-text",
  // Systems
  Linux: "linux",
  Windows: "dv-windows",
  Yocto: "lu-blocks",
  // Design
  Figma: "figma",
  Canva: "dv-canva",
  Blender: "blender",
  // Project stacks only
  Android: "android",
  Cubit: "lu-boxes",
  Bloc: "lu-boxes",
  React: "react",
  TypeScript: "typescript",
  "Tailwind CSS": "tailwindcss",
  Playwright: "lu-scan-eye",
  "HTTP API": "lu-webhook",
  "OCR API": "lu-scan-text",
  "HC-SR04": "lu-radar",
  "CH-926": "lu-coins",
  RC522: "lu-nfc",
};

/** Every group icon, for the admin's picker. */
export const GROUP_ICON_IDS: GroupIcon[] = [
  "code", "brain", "data-engineering", "smartphone", "globe", "database", "cpu", "cloud", "wrench", "monitor", "palette",
];

/** Every soft-skill icon, for the admin's picker. */
export const SOFT_ICON_IDS: SoftIcon[] = ["puzzle", "users", "shuffle", "hourglass", "lightbulb", "book", "messages"];

/** Symbol shown for a skill with no logo of its own. */
export const FALLBACK_TECH_ICON = "lu-blocks";

/** Icon of a skill: the one picked in the admin, else the name map, else a generic one. */
export function techIcon(picked: string | undefined, name: string): string {
  return picked ?? TECH_ICONS[name] ?? FALLBACK_TECH_ICON;
}

export function groupIcon(picked: string | undefined, name: string): GroupIcon {
  const id = picked ?? GROUP_ICONS[name];
  return (GROUP_ICON_IDS as string[]).includes(id ?? "") ? (id as GroupIcon) : "wrench";
}

export function softIcon(picked: string | undefined, name: string): SoftIcon {
  const id = picked ?? SOFT_ICONS[name];
  return (SOFT_ICON_IDS as string[]).includes(id ?? "") ? (id as SoftIcon) : "lightbulb";
}
