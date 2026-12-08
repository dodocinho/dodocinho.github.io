export const projectCategories = ["instalacoes", "software", "web"] as const;

type ProjectCategory = (typeof projectCategories)[number];

type Project = {
  id: string;
  slug: string;
  title: string;
  filename: string;
  category: ProjectCategory;
};

// A categoria define a pasta; os IDs dos projetos permanecem fixos.
export const projects = [
  { id: "001", slug: "colunas", title: "Colunas interativas", filename: "colunas", category: "instalacoes" },
  { id: "002", slug: "brisas", title: "Brisas Controladas", filename: "brisas-controladas", category: "software" },
  { id: "003", slug: "moksha", title: "Übermenschmaschine", filename: "moksha", category: "instalacoes" },
  { id: "004", slug: "arterias", title: "Artérias", filename: "arterias", category: "instalacoes" },
  { id: "005", slug: "shaderslab", title: "Shaderslab", filename: "shaderslab", category: "web" },
  { id: "006", slug: "vegas", title: "Vegas", filename: "vegas", category: "web" },
  { id: "007", slug: "corpo-expandido", title: "Corpo Expandido", filename: "corpo-expandido", category: "instalacoes" },
] as const satisfies readonly Project[];

export type PortfolioEntryId = "home" | "about" | "contact" | (typeof projects)[number]["slug"];
