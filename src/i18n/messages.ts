const pt = {
  pageTitle: "Dodô Carreira — código, visuais e brisas",
  contentLabel: "Conteúdo do portfólio",
  languageLabel: "Idioma do site",
  header: {
    tagline: "Código - visuais - brisas",
    system: "Sistema operacional",
    location: "Brasil · UTC−03",
    edition: "D/OS, volume 002",
  },
  footer: "Feito com carinho e robôs [devidamente] monitorados",
  logo: {
    label: "Logo de Dodô: alternar rosa e azul",
    hint: "Clique para trocar a cor",
  },
  tree: {
    label: "Arquivos do portfólio",
    open: "Abrir",
    close: "Fechar",
    overview: "visão-geral",
    projects: "projetos/",
    about: "sobre.txt",
    contact: "contato.link",
    categories: {
      instalacoes: { title: "Instalações", directory: "instalacoes/" },
      software: { title: "Software audiovisual", directory: "software/" },
      web: { title: "Experimentos web", directory: "web/" },
    },
  },
  nextProverb: "Mostrar próxima frase",
};

// A mesma estrutura mantém os textos dos dois idiomas completos.
const en: typeof pt = {
  pageTitle: "Dodô Carreira — code, visuals and vibes",
  contentLabel: "Portfolio content",
  languageLabel: "Site language",
  header: {
    tagline: "Code - visuals - vibes",
    system: "Operating system",
    location: "Brazil · UTC−03",
    edition: "D/OS, volume 002",
  },
  footer: "Made with care and [properly] supervised robots",
  logo: {
    label: "Dodô’s logo: switch between pink and blue",
    hint: "Click to change the color",
  },
  tree: {
    label: "Portfolio files",
    open: "Open",
    close: "Close",
    overview: "overview",
    projects: "projects/",
    about: "about.txt",
    contact: "contact.link",
    categories: {
      instalacoes: { title: "Installations", directory: "installations/" },
      software: { title: "Audiovisual software", directory: "software/" },
      web: { title: "Web experiments", directory: "web/" },
    },
  },
  nextProverb: "Show next phrase",
};

export const messages = { pt, en };
export type Locale = keyof typeof messages;
