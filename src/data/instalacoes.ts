import { projects } from "./portfolio";
import type { TextoProjeto, MidiaProjeto } from "./midias";

export type ProjetoInstalacao = Extract<(typeof projects)[number], { category: "instalacoes" }>;
export type ConteudoInstalacao = {
  ano: string | null;
  espaco: string | null;
  participacao: TextoProjeto | null;
  creditos: TextoProjeto | null;
  fichaNoFinal?: boolean;
  descricao: (TextoProjeto & {
    linkProjeto?: { slug: (typeof projects)[number]["slug"]; rotulo: TextoProjeto };
  })[];
  midias: MidiaProjeto[];
  links?: { url: string; rotulo: TextoProjeto }[];
};

export const instalacoes = projects.filter((projeto): projeto is ProjetoInstalacao => projeto.category === "instalacoes");

// Adicione fotos e vídeos em midias, com caminhos de public/, URLs de arquivos ou registros do Vimeo/YouTube.
// Os textos aceitam pt/en/es; sem tradução, preservamos o original em português.
// Campos vazios são intencionais: aguardam os registros e textos de cada obra.
export const conteudosInstalacoes: Record<ProjetoInstalacao["slug"], ConteudoInstalacao> = {
  colunas: {
    ano: "2017",
    espaco: "Sesc Bauru",
    participacao: {
      pt: "Criação e desenvolvimento com openFrameworks e Kinect",
      en: "Creation and development with openFrameworks and Kinect",
      es: "Creación y desarrollo con openFrameworks y Kinect",
    },
    creditos: { pt: "Dodô Carreira e Danielle Rheder", en: "Dodô Carreira and Danielle Rheder", es: "Dodô Carreira y Danielle Rheder" },
    descricao: [
      {
        pt: "Colunas nasceu como um teste de interatividade desenvolvido em openFrameworks com Kinect. O trabalho foi apresentado como protótipo inicial em um evento no Sesc Bauru, explorando a relação entre o movimento do público e a imagem projetada.",
        en: "Colunas began as an experiment in interactivity developed with openFrameworks and Kinect. The work was first presented as an early prototype at an event at Sesc Bauru, exploring the relationship between the audience’s movement and the projected image.",
        es: "Colunas nació como una prueba de interactividad desarrollada con openFrameworks y Kinect. La obra se presentó como un prototipo inicial en un evento en el Sesc Bauru, explorando la relación entre el movimiento del público y la imagen proyectada.",
      },
      {
        pt: "A experiência chamou a atenção de pessoas da instituição e abriu caminho para um novo convite: realizar uma projeção na fachada do Sesc Bauru em comemoração aos 70 anos do Sesc. O que começou como um experimento ganhou a escala da arquitetura, levando a interação para a fachada.",
        en: "The experience caught the attention of people at the institution and led to an invitation to create a projection on the façade of Sesc Bauru for Sesc’s 70th anniversary. What began as an experiment grew to an architectural scale, bringing the interaction to the building’s façade.",
        es: "La experiencia llamó la atención de personas de la institución y dio lugar a una invitación para realizar una proyección en la fachada del Sesc Bauru por los 70 años del Sesc. Lo que comenzó como un experimento adquirió una escala arquitectónica, llevando la interacción a la fachada.",
      },
    ],
    midias: [
      {
        id: "colunas-sesc-70-anos",
        tipo: "video",
        provedor: "vimeo",
        vimeoId: "240528730",
        src: "https://vimeo.com/240528730",
        textoAlternativo: {
          pt: "Colunas — registro da projeção interativa na fachada do Sesc Bauru durante a comemoração dos 70 anos do Sesc",
          en: "Colunas — interactive projection on the façade of Sesc Bauru during Sesc’s 70th anniversary celebration",
          es: "Colunas — registro de la proyección interactiva en la fachada del Sesc Bauru durante la celebración de los 70 años del Sesc",
        },
        legenda: {
          pt: "Projeção interativa na fachada · Sesc 70 anos.",
          en: "Interactive façade projection · Sesc’s 70th anniversary.",
          es: "Proyección interactiva en la fachada · Sesc 70 años.",
        },
      },
      {
        id: "colunas-fachada",
        tipo: "foto",
        src: "/images/instalacoes/colunas/fachada-sesc-bauru.webp",
        textoAlternativo: {
          pt: "Público diante da fachada do Sesc Bauru iluminada por uma projeção geométrica roxa e amarela, com a marca Sesc 70 anos",
          en: "Audience in front of Sesc Bauru’s façade, lit by a purple and yellow geometric projection with the Sesc 70th anniversary logo",
          es: "Público frente a la fachada del Sesc Bauru iluminada por una proyección geométrica violeta y amarilla, con la marca Sesc 70 años",
        },
        legenda: {
          pt: "Projeção na fachada do Sesc Bauru.",
          en: "Projection on the façade of Sesc Bauru.",
          es: "Proyección en la fachada del Sesc Bauru.",
        },
      },
      {
        id: "colunas-publico",
        tipo: "foto",
        src: "/images/instalacoes/colunas/interacao-publico.webp",
        textoAlternativo: {
          pt: "Participante com os braços erguidos diante da projeção de padrões geométricos na fachada do Sesc Bauru",
          en: "A participant with raised arms in front of geometric patterns projected onto the façade of Sesc Bauru",
          es: "Participante con los brazos levantados frente a la proyección de patrones geométricos en la fachada del Sesc Bauru",
        },
        legenda: {
          pt: "O gesto do público e a imagem projetada.",
          en: "Audience gestures and the projected image.",
          es: "El gesto del público y la imagen proyectada.",
        },
      },
    ],
  },
  moksha: {
    ano: "2018",
    fichaNoFinal: true,
    espaco: "Espaço Protótipo · Bauru, SP",
    participacao: {
      pt: "Interatividade computacional com openFrameworks e Kinect",
      en: "Computational interaction with openFrameworks and Kinect",
      es: "Interactividad computacional con openFrameworks y Kinect",
    },
    creditos: {
      pt: "Direção: Daniela Peixoto e Danielle Rheder.\nInteratividade: Dodô Carreira (Evandro Barbosa Carreira).\nTrilha sonora: Lucas Assis e Victor Brites.\nEstrutura: Bambu Taquara.\nArquitetura: Camila Dias.",
      en: "Direction: Daniela Peixoto and Danielle Rheder.\nInteraction: Dodô Carreira (Evandro Barbosa Carreira).\nSoundtrack: Lucas Assis and Victor Brites.\nStructure: Bambu Taquara.\nArchitecture: Camila Dias.",
      es: "Dirección: Daniela Peixoto y Danielle Rheder.\nInteractividad: Dodô Carreira (Evandro Barbosa Carreira).\nBanda sonora: Lucas Assis y Victor Brites.\nEstructura: Bambu Taquara.\nArquitectura: Camila Dias.",
    },
    descricao: [
      {
        pt: "Moksha — Uma experiência solo é uma videoinstalação interativa que convida o visitante a uma jornada por si mesmo. Concebida e dirigida por Daniela Peixoto e Danielle Rheder como trabalho de conclusão de curso de Rádio e TV da Unesp, foi aberta ao público em 16 e 17 de junho de 2018 no Espaço Protótipo, na Rua Monsenhor Claro, 2-57, em Bauru.",
        en: "Moksha — Uma experiência solo is an interactive video installation that invites each visitor on a journey into themselves. Conceived and directed by Daniela Peixoto and Danielle Rheder as their graduation project in Radio and Television at Unesp, it opened to the public on June 16 and 17, 2018, at Espaço Protótipo, Rua Monsenhor Claro, 2-57, in Bauru, Brazil.",
        es: "Moksha — Uma experiência solo es una videoinstalación interactiva que invita al visitante a recorrer su propio interior. Concebida y dirigida por Daniela Peixoto y Danielle Rheder como trabajo de fin de carrera de Radio y Televisión de la Unesp, se abrió al público los días 16 y 17 de junio de 2018 en el Espaço Protótipo, en la Rua Monsenhor Claro, 2-57, en Bauru, Brasil.",
      },
      {
        pt: "Inspirada em leituras de Jung, Nietzsche e Joseph Campbell, a obra transforma o ciclo de vida, morte e renascimento em uma experiência corporal. Nove etapas conduzem o percurso: entrar em si, útero, nascimento, pré-sol, sol/morte, renascimento, batalha contra o ego, dissolução do ego e expansão da consciência. Água, mariposa, raízes e a própria sombra do participante compõem uma narrativa sobre transformação e desprendimento.",
        en: "Drawing on readings of Jung, Nietzsche and Joseph Campbell, the work turns the cycle of life, death and rebirth into a bodily experience. Nine stages shape the journey: entering oneself, the womb, birth, pre-sun, sun/death, rebirth, a battle with the ego, dissolution of the ego and expansion of consciousness. Water, a moth, roots and the participant’s own shadow form a narrative of transformation and letting go.",
        es: "Inspirada en lecturas de Jung, Nietzsche y Joseph Campbell, la obra transforma el ciclo de vida, muerte y renacimiento en una experiencia corporal. Nueve etapas guían el recorrido: entrar en uno mismo, útero, nacimiento, pre-sol, sol/muerte, renacimiento, batalla contra el ego, disolución del ego y expansión de la conciencia. El agua, una polilla, las raíces y la propia sombra del participante componen una narrativa de transformación y desprendimiento.",
      },
      {
        pt: "Desenvolvi a interatividade em C++ com openFrameworks e Kinect e implementei os shaders em GLSL. Também utilizei um software próprio, que desenvolvi para performances ao vivo e videoinstalações: a",
        en: "I developed the interaction in C++ with openFrameworks and Kinect and implemented the shaders in GLSL. I also used my own software, which I developed for live performances and video installations:",
        es: "Desarrollé la interactividad en C++ con openFrameworks y Kinect e implementé los shaders en GLSL. También utilicé un software propio, que desarrollé para performances en vivo y videoinstalaciones: la",
        linkProjeto: {
          slug: "brisas",
          rotulo: { pt: "Controladora de Brisa", en: "Controladora de Brisa", es: "Controladora de Brisa" },
        },
      },
      {
        pt: "A criação foi coletiva, construída em encontros chamados Chás de Criação e no diálogo entre programação, vídeo, ilustração, animação e som. A trilha original e a estrutura de bambu e tecido envolviam o visitante em um espaço sensorial próprio. O código está disponível no repositório ubermenschmaschine, do Brisarte, como parte da documentação do projeto.",
        en: "The work grew through collective sessions called Chás de Criação and a dialogue between programming, video, illustration, animation and sound. An original soundtrack and a bamboo-and-fabric structure surrounded visitors in a dedicated sensory space. The code is available in Brisarte’s ubermenschmaschine repository as part of the project’s documentation.",
        es: "La creación fue colectiva, a través de encuentros llamados Chás de Criação y del diálogo entre programación, vídeo, ilustración, animación y sonido. La banda sonora original y la estructura de bambú y tela envolvían al visitante en un espacio sensorial propio. El código está disponible en el repositorio ubermenschmaschine, de Brisarte, como parte de la documentación del proyecto.",
      },
    ],
    links: [
      {
        url: "https://github.com/brisarte/ubermenschmaschine",
        rotulo: { pt: "Código do projeto no GitHub", en: "Project code on GitHub", es: "Código del proyecto en GitHub" },
      },
      {
        url: "https://www.youtube.com/watch?v=be8YcsdnK0o&t=558s",
        rotulo: { pt: "Créditos completos no vídeo", en: "Full credits in the video", es: "Créditos completos en el vídeo" },
      },
    ],
    midias: [
      {
        id: "moksha-registro",
        tipo: "video",
        provedor: "youtube",
        youtubeId: "be8YcsdnK0o",
        src: "https://www.youtube.com/watch?v=be8YcsdnK0o",
        textoAlternativo: {
          pt: "Moksha — Uma experiência solo: registro da videoinstalação interativa no Espaço Protótipo",
          en: "Moksha — Uma experiência solo: documentation of the interactive video installation at Espaço Protótipo",
          es: "Moksha — Uma experiência solo: registro de la videoinstalación interactiva en el Espaço Protótipo",
        },
        legenda: {
          pt: "Uma experiência solo · Espaço Protótipo, 2018.",
          en: "A solo experience · Espaço Protótipo, 2018.",
          es: "Una experiencia individual · Espaço Protótipo, 2018.",
        },
      },
      {
        id: "moksha-corpo-sombra",
        tipo: "foto",
        src: "/images/instalacoes/moksha/corpo-e-sombra.webp",
        textoAlternativo: {
          pt: "Participante movimenta os braços diante de silhuetas claras projetadas sobre a tela de tecido da instalação",
          en: "A participant moves their arms in front of pale silhouettes projected onto the installation’s fabric screen",
          es: "Participante mueve los brazos frente a siluetas claras proyectadas sobre la pantalla de tela de la instalación",
        },
        legenda: {
          pt: "O corpo encontra a própria sombra.",
          en: "The body encounters its own shadow.",
          es: "El cuerpo se encuentra con su propia sombra.",
        },
      },
      {
        id: "moksha-espaco-sensorial",
        tipo: "foto",
        src: "/images/instalacoes/moksha/espaco-sensorial.webp",
        textoAlternativo: {
          pt: "Projeção verde e linhas luminosas sobre o tecido da estrutura de Moksha, com a silhueta de um participante",
          en: "Green projection and luminous lines on Moksha’s fabric structure, with a participant’s silhouette",
          es: "Proyección verde y líneas luminosas sobre la estructura de tela de Moksha, con la silueta de un participante",
        },
        legenda: {
          pt: "Imagem, corpo e espaço em diálogo.",
          en: "Image, body and space in dialogue.",
          es: "Imagen, cuerpo y espacio en diálogo.",
        },
      },
      {
        id: "moksha-cartaz",
        tipo: "foto",
        src: "/images/instalacoes/moksha/cartaz.webp",
        textoAlternativo: {
          pt: "Arte de divulgação com mariposa sobre um rosto em roxo e azul, anunciando entrada gratuita no Espaço Protótipo em 16 e 17 de junho",
          en: "Promotional artwork with a moth over a purple and blue face, announcing free admission at Espaço Protótipo on June 16 and 17",
          es: "Arte promocional con una polilla sobre un rostro violeta y azul, anunciando entrada gratuita al Espaço Protótipo los días 16 y 17 de junio",
        },
        legenda: {
          pt: "Arte de divulgação · 16 e 17 de junho de 2018.",
          en: "Promotional artwork · June 16–17, 2018.",
          es: "Arte promocional · 16 y 17 de junio de 2018.",
        },
      },
    ],
  },
  arterias: { ano: null, espaco: null, participacao: null, creditos: null, descricao: [], midias: [] },
  "corpo-expandido": { ano: null, espaco: null, participacao: null, creditos: null, descricao: [], midias: [] },
};
