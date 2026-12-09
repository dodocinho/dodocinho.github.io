import { projects } from "./portfolio";
import type { MidiaProjeto } from "./midias";

export const software = projects.find(projeto => projeto.slug === "brisas")!;
export const projetosWeb = projects.filter((projeto): projeto is Extract<(typeof projects)[number], { category: "web" }> => projeto.category === "web");
export type ProjetoWeb = (typeof projetosWeb)[number];

export const githubSoftware = "https://github.com/dodocinho/brisascontroladas";
// Captura preservada da referência: bin/data/img/screenshot.png, repositório
// dodocinho/brisascontroladas, revisão b080917c5b95a01bea96765d19686a6cad74b037.
export const midiasSoftware: MidiaProjeto[] = [{
  id: "interface", tipo: "foto", src: "/images/projetos/brisas-controladas.png",
  textoAlternativo: {
    pt: "Interface do Brisas Controladas com camadas, controles de imagem e saída visual rosa e ciano",
    en: "Brisas Controladas interface with layers, image controls and pink and cyan visual output",
    es: "Interfaz de Brisas Controladas con capas, controles de imagen y salida visual rosa y cian",
  },
  legenda: {
    pt: "Interface da controladora · registro do repositório do projeto.",
    en: "Controller interface · image from the project repository.",
    es: "Interfaz de la controladora · imagen del repositorio del proyecto.",
  },
}];

export const conteudosWeb: Record<ProjetoWeb["slug"], { url: string; github: string; camera: boolean }> = {
  shaderslab: { url: "/projects/shaderslab/index.html", github: "https://github.com/dodocinho/shaderslab", camera: true },
  vegas: { url: "/projects/shadervegas/index.html", github: "https://github.com/dodocinho/shadervegas", camera: false },
};
