type Technology = { name: string; primary?: boolean };
type StackGroup = { title: string; description: string; technologies: Technology[] };

export const stackGroups: StackGroup[] = [
  {
    title: "Back-end",
    description: "Sistemas, regras e serviços.",
    technologies: [
      { name: "Python", primary: true },
      { name: "PHP", primary: true },
      { name: "C#" },
      { name: ".NET / ASP.NET Core" },
    ],
  },
  {
    title: "Dados",
    description: "Consultas, BI, organização e persistência.",
    technologies: [
      { name: "SQL", primary: true },
      { name: "MySQL", primary: true },
      { name: "PostgreSQL", primary: true },
      { name: "Power BI" },
      { name: "Power Query (ETL)" },
      { name: "Excel / Power Pivot" },
    ],
  },
  {
    title: "Integração",
    description: "Conexões entre sistemas, APIs e segurança.",
    technologies: [
      { name: "APIs REST", primary: true },
      { name: "Segurança Web (2FA)" },
    ],
  },
  {
    title: "Automação",
    description: "Rotinas em lote e pipelines geoespaciais.",
    technologies: [
      { name: "Python", primary: true },
      { name: "Scripts", primary: true },
      { name: "Processamento em lote", primary: true },
      { name: "GDAL" },
      { name: "GIS" },
      { name: "MapLibre" },
      { name: "PMTiles" },
    ],
  },
  {
    title: "Web",
    description: "Interfaces como parte da solução.",
    technologies: [
      { name: "WordPress", primary: true },
      { name: "JavaScript" },
      { name: "TypeScript" },
      { name: "React" },
      { name: "Next.js" },
    ],
  },
  {
    title: "Ferramentas",
    description: "Versionamento e ambiente de desenvolvimento.",
    technologies: [
      { name: "Git", primary: true },
      { name: "GitHub", primary: true },
      { name: "Docker" },
    ],
  },
  {
    title: "IA aplicada",
    description: "Multiagentes, engenharia de contexto e consulta técnica.",
    technologies: [
      { name: "Sistemas Multiagentes", primary: true },
      { name: "Engenharia de Contexto", primary: true },
      { name: "LLMs" },
      { name: "ChatGPT" },
      { name: "Prompt Engineering" },
      { name: "IA Generativa" },
    ],
  },
];
