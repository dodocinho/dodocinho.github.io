import { projects, type PortfolioEntryId } from "../data/portfolio";

const entradas = new Set<string>(["home", "projects", "about", "contact", ...projects.map(projeto => projeto.slug)]);

// Hashes mantêm links diretos compatíveis com hospedagem estática e deixam
// /projects/... disponível para os experimentos independentes.
export function urlEntrada(entrada: PortfolioEntryId) { return `/#${entrada}`; }

export function resolverEntrada(hash: string): PortfolioEntryId | null {
  if (!hash || hash === "#") return "home";
  try {
    const entrada = decodeURIComponent(hash.slice(1));
    return entradas.has(entrada) ? entrada as PortfolioEntryId : null;
  } catch {
    return null;
  }
}
