/**
 * src/data/site.ts -- fuente de verdad unica del portfolio.
 * Si algo cambia (skills, experiencia, redes, copy...) se toca UN solo fichero.
 */

export const identity = {
  handle:   "altaskur",
  name:     "Isaac Julián Pavón Ruiz",
  role:     "Frontend Developer",
  location: "Alicante, ES",
  email:    "altaskur@gmail.com",
  web:      "altaskur.dev",
  status:   "abierto a ofertas",
};

export const aboutParagraphs = [
  "Desarrollador frontend especializado en Angular. Remoto desde Alicante.",
  "Trabajo en aplicaciones de largo recorrido donde la complejidad está en mantener, escalar y no romper lo existente.",
  "Fuera del entorno laboral suelo estar montando cosas: homelab, IA local, tooling, IoT o aplicaciones propias. Parte de eso acaba en posts, charlas o proyectos.",
];

export const skills = {
  frontend:   ["Angular 18-21", "TypeScript", "JavaScript", "HTML5", "CSS3/SCSS", "PrimeNG", "Ionic", "Astro", "SSR"],
  a11y:       ["WCAG 2.1/2.2", "Lighthouse", "WAVE", "IBM Equal Access", "ARIA", "i18n"],
  backend:    ["Node.js", "Express", "Docker"],
  tooling:    ["ESLint", "Prettier", "Husky", "CommitLint", "Stylelint", "Storybook", "SonarQube", "GitHub Actions", "Azure DevOps", "Claude Code", "GitHub Copilot", "Ollama"],
  explorando: ["React", "Vue", "FastAPI", "PostgreSQL"],
};

// ─── Experiencia ──────────────────────────────────────────────────────────────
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
      "Desarrollo de herramientas internas agrotech para sustituir procesos basados en Excel y aplicaciones dispersas.",
      "Angular v17+ con Signals y standalone components en dos proyectos principales.",
      "Implementación de SSR en proyecto clave con requisitos reales de accesibilidad (WCAG 2.1/2.2).",
      "Gestión de estado combinando Signals + RxJS en escenarios complejos.",
      "Resolución de problemas de estado y rendimiento en tablas y formularios complejos con lógica dinámica.",
      "Adaptación y extensión de componentes PrimeNG para encajar con el Design System.",
      "Trabajo directo con backend (.NET).",
    ],
    stack: "Angular · Signals · SSR · PrimeNG · Storybook · RxJS",
  },
];

export const talks = [
  {
    event: "DevFest Alicante 2025",
    title: "Accesibilidad en dos tiempos",
    date:  "nov 2025",
    role:  "Ponente",
  },
];

export const taglines = [
  "Angular · WCAG · open source",
  "developer · speaker · remoto",
  "local-first · a11y · enterprise",
  "accesibilidad · IA aplicada · remoto",
];

export const socials = [
  { name: "GitHub",   url: "https://github.com/altaskur",               username: "@altaskur",      description: "Código, proyectos y contribuciones",   color: "#ffffff" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/isaac-julian/", username: "isaac-julian",   description: "Networking y experiencia profesional",  color: "#0077b5" },
  { name: "Twitch",   url: "https://www.twitch.tv/altaskur",            username: "@altaskur",      description: "Streaming de programación en directo",  color: "#9147ff" },
  { name: "Dev.to",   url: "https://dev.to/altaskur",                   username: "@altaskur",      description: "Artículos técnicos y tutoriales",       color: "#ffffff" },
  { name: "BlueSky",  url: "https://bsky.app/profile/altaskur.live",    username: "@altaskur.live", description: "Pensamientos y comunidad dev",          color: "#1185fe" },
  { name: "YouTube",  url: "https://www.youtube.com/@altaskur",         username: "@altaskur",      description: "Charlas, talleres y tutoriales",        color: "#ff0000" },
];
