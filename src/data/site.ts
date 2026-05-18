/**
 * src/data/site.ts — fuente de verdad única del portfolio.
 *
 * Todos los componentes del site y la terminal leen de aquí.
 * Si algo cambia (skills, experiencia, redes, copy...) se toca UN solo fichero.
 */

// ─── Identidad ────────────────────────────────────────────────────────────────
export const identity = {
  handle:   "altaskur",
  name:     "Isaac Julián Pavón Ruiz",
  role:     "Frontend Engineer",
  location: "Elda, Alicante, ES",
  email:    "altaskur@gmail.com",
  web:      "altaskur.dev",
  status:   "abierto a ofertas",
};

// ─── Sobre mí — párrafos de AboutSection ─────────────────────────────────────
export const aboutParagraphs = [
  "Desarrollador frontend especializado en Angular. Remoto desde Alicante.",
  "Trabajo en aplicaciones de largo recorrido donde la complejidad está en mantener, escalar y no romper lo existente.",
  "Me muevo entre arquitectura, estado, accesibilidad y decisiones que impactan directamente en producto.",
];

// ─── Skills — secciones de AboutSection + skills.json en terminal ─────────────
export const skills = {
  frontend:   ["Angular 18–21", "TypeScript", "JavaScript", "HTML5", "CSS3/SCSS", "PrimeNG", "Ionic", "Astro", "SSR"],
  a11y:       ["WCAG 2.1/2.2", "Lighthouse", "WAVE", "IBM Equal Access", "ARIA", "i18n"],
  ia:         ["Ollama", "LLMs locales", "Claude Code", "GitHub Copilot"],
  backend:    ["Node.js", "Express", "Docker"],
  tooling:    ["ESLint", "Prettier", "Husky", "CommitLint", "Stylelint", "Storybook", "SonarQube", "GitHub Actions", "Azure DevOps"],
  explorando: ["React", "Vue", "FastAPI", "PostgreSQL"],
};

// ─── Experiencia — ExperienceSection + cv.txt en terminal ────────────────────
export interface ExperienceEntry {
  role:     string;
  company:  string;
  location: string;
  period:   string;
  items:    string[];
  stack:    string;
}

export const experiencia: ExperienceEntry[] = [
  {
    role:     "Frontend Developer",
    company:  "CONVOTIS Iberia",
    location: "Remoto",
    period:   "ago 2024 – actualidad",
    items: [
      "Herramientas internas agrotech para digitalizar y unificar flujos que antes dependían de Excel y múltiples aplicaciones.",
      "Angular v17+ con Signals y standalone components en dos proyectos principales.",
      "Implementación de SSR en proyecto clave con requisitos reales de accesibilidad (WCAG 2.1/2.2).",
      "Gestión de estado combinando Signals + RxJS en escenarios complejos.",
      "Adaptaciones y limitaciones sobre PrimeNG + mantenimiento del Design System con Storybook.",
      "Trabajo directo con backend (.NET).",
    ],
    stack: "Angular · Signals · SSR · PrimeNG · Storybook · RxJS",
  },
];

// ─── Redes sociales — SocialSection + contact.txt en terminal ─────────────────
// SVG icons los añade SocialSection.astro localmente; aquí solo el dato estructural.
export const socials = [
  { name: "GitHub",   url: "https://github.com/altaskur",               username: "@altaskur",      description: "Código, proyectos y contribuciones",   color: "#ffffff" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/isaac-julián/",  username: "isaac-julián",   description: "Networking y experiencia profesional",  color: "#0077b5" },
  { name: "Twitch",   url: "https://www.twitch.tv/altaskur",             username: "@altaskur",      description: "Streaming de programación en directo",  color: "#9147ff" },
  { name: "Dev.to",   url: "https://dev.to/altaskur",                    username: "@altaskur",      description: "Artículos técnicos y tutoriales",       color: "#ffffff" },
  { name: "BlueSky",  url: "https://bsky.app/profile/altaskur.live",     username: "@altaskur.live", description: "Pensamientos y comunidad dev",          color: "#1185fe" },
  { name: "YouTube",  url: "https://www.youtube.com/@altaskur",          username: "@altaskur",      description: "Charlas, talleres y tutoriales",        color: "#ff0000" },
];
