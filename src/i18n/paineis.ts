const pt = {
  visitas: {
    titulo: "Visitas", total: "sessões desde o início", ultimas24h: "Últimas 24h", recentes: "Passaram por aqui",
    historico: "Histórico acumulado", totalHistorico: "sessões no histórico", sessoes: "sessões",
    totalHistoricoUma: "sessão no histórico", sessao: "sessão",
    porPais: "Por país", porCidade: "Por cidade", paisDesconhecido: "País não identificado", cidadeDesconhecida: "Cidade não identificada",
    limiteHistorico: "Até 10 países e cidades com mais sessões.", historicoVazio: "Ainda não há sessões no histórico.",
    historicoParcial: "O histórico de origem cobre parte do total de sessões.",
    vazio: "Nenhuma sessão nas últimas 24h.", semLocalizacao: "Local não identificado", aproximado: "Localização e horário aproximados.",
    rodape: "Sessões de 30 min · sem IP no banco", consulta: "Consulta", carregando: "Consultando visitas…",
    semConfiguracao: "O contador ainda não está conectado.", indisponivel: "Não foi possível consultar as visitas agora.",
  },
  label: "Sinais do portfólio",
  sessao: {
    titulo: "Sua sessão", conexao: "Conexão", visitante: "Visitante", online: "Online", offline: "Offline",
    ip: "IP", estadoIp: { carregando: "Consultando…", semConfiguracao: "Não conectado", indisponivel: "Indisponível" }, navegador: "Navegador", sistema: "Sistema", janela: "Janela", idioma: "Idioma",
    desconhecido: "Não identificado", rodape: "Seu IP aparece só para você",
  },
  github: {
    titulo: "Últimos commits", escopo: "Nos projetos públicos de @dodocinho", carregando: "Buscando no GitHub…",
    vazio: "Nenhum commit disponível.", indisponivel: "O GitHub não respondeu. Você pode abrir os repositórios pelo perfil.",
    parcial: "Alguns repositórios não responderam.", desatualizado: "Sem conexão com o GitHub. Exibindo a última consulta salva.",
    atualizado: "Consulta", cache: "Cache local · 15 min", perfil: "Abrir perfil no GitHub",
  },
  sinal: { titulo: "Sinal visual", descricao: "Experimentação contínua", detalhe: "Som / números / cores" },
  identidade: "Explorações pessoais",
};
const en: typeof pt = {
  visitas: {
    titulo: "Visits", total: "sessions since the start", ultimas24h: "Last 24h", recentes: "Passed by here",
    historico: "All-time history", totalHistorico: "sessions in the history", sessoes: "sessions",
    totalHistoricoUma: "session in the history", sessao: "session",
    porPais: "By country", porCidade: "By city", paisDesconhecido: "Unknown country", cidadeDesconhecida: "Unknown city",
    limiteHistorico: "Up to 10 countries and cities with the most sessions.", historicoVazio: "No sessions in the history yet.",
    historicoParcial: "Location history covers part of the total sessions.",
    vazio: "No sessions in the last 24h.", semLocalizacao: "Unknown location", aproximado: "Approximate location and time.",
    rodape: "30 min sessions · no IP in database", consulta: "Fetched", carregando: "Fetching visits…",
    semConfiguracao: "The counter is not connected yet.", indisponivel: "Could not fetch visits right now.",
  },
  label: "Portfolio signals",
  sessao: {
    titulo: "Your session", conexao: "Connection", visitante: "Visitor", online: "Online", offline: "Offline",
    ip: "IP", estadoIp: { carregando: "Fetching…", semConfiguracao: "Not connected", indisponivel: "Unavailable" }, navegador: "Browser", sistema: "System", janela: "Window", idioma: "Language",
    desconhecido: "Unknown", rodape: "Your IP is only shown to you",
  },
  github: {
    titulo: "Latest commits", escopo: "Across @dodocinho's public projects", carregando: "Fetching from GitHub…",
    vazio: "No commits available.", indisponivel: "GitHub did not respond. You can open the repositories through the profile.",
    parcial: "Some repositories did not respond.", desatualizado: "Cannot reach GitHub. Showing the last saved response.",
    atualizado: "Fetched", cache: "Local cache · 15 min", perfil: "Open GitHub profile",
  },
  sinal: { titulo: "Visual signal", descricao: "Continuous experimentation", detalhe: "Sound / numbers / colors" },
  identidade: "Personal explorations",
};
const es: typeof pt = {
  visitas: {
    titulo: "Visitas", total: "sesiones desde el inicio", ultimas24h: "Últimas 24h", recentes: "Pasaron por aquí",
    historico: "Historial acumulado", totalHistorico: "sesiones en el historial", sessoes: "sesiones",
    totalHistoricoUma: "sesión en el historial", sessao: "sesión",
    porPais: "Por país", porCidade: "Por ciudad", paisDesconhecido: "País desconocido", cidadeDesconhecida: "Ciudad desconocida",
    limiteHistorico: "Hasta 10 países y ciudades con más sesiones.", historicoVazio: "Aún no hay sesiones en el historial.",
    historicoParcial: "El historial de origen cubre parte del total de sesiones.",
    vazio: "No hay sesiones en las últimas 24h.", semLocalizacao: "Ubicación desconocida", aproximado: "Ubicación y hora aproximadas.",
    rodape: "Sesiones de 30 min · sin IP en la base", consulta: "Consulta", carregando: "Consultando visitas…",
    semConfiguracao: "El contador aún no está conectado.", indisponivel: "No se pudieron consultar las visitas ahora.",
  },
  label: "Señales del portafolio",
  sessao: {
    titulo: "Tu sesión", conexao: "Conexión", visitante: "Visitante", online: "Online", offline: "Offline",
    ip: "IP", estadoIp: { carregando: "Consultando…", semConfiguracao: "Sin conexión", indisponivel: "No disponible" }, navegador: "Navegador", sistema: "Sistema", janela: "Ventana", idioma: "Idioma",
    desconhecido: "No identificado", rodape: "Tu IP solo se muestra para ti",
  },
  github: {
    titulo: "Últimos commits", escopo: "En los proyectos públicos de @dodocinho", carregando: "Consultando GitHub…",
    vazio: "No hay commits disponibles.", indisponivel: "GitHub no respondió. Puedes abrir los repositorios desde el perfil.",
    parcial: "Algunos repositorios no respondieron.", desatualizado: "Sin conexión con GitHub. Mostrando la última consulta guardada.",
    atualizado: "Consulta", cache: "Caché local · 15 min", perfil: "Abrir perfil en GitHub",
  },
  sinal: { titulo: "Señal visual", descricao: "Experimentación continua", detalhe: "Sonido / números / colores" },
  identidade: "Exploraciones personales",
};
export const textosPaineis = { pt, en, es };
