import { useEffect, useState } from "react";
import { consultarIpSessao, type IpSessao } from "../../servicos/sessao";

export function identificarNavegador(agente: string) {
  if (/Edg(?:e|A|iOS)?\//.test(agente)) return "Edge";
  if (/OPR\/|Opera|OPT\//.test(agente)) return "Opera";
  if (/Firefox\/|FxiOS\//.test(agente)) return "Firefox";
  if (/SamsungBrowser\//.test(agente)) return "Samsung Internet";
  if (/Chrome\/|CriOS\//.test(agente)) return "Chrome";
  if (/Safari\//.test(agente)) return "Safari";
  return null;
}

export function identificarSistema(agente: string, pontosToque: number) {
  if (/iPhone|iPad|iPod/.test(agente) || (/Macintosh/.test(agente) && pontosToque > 1)) return "iOS / iPadOS";
  if (/Android/.test(agente)) return "Android";
  if (/Windows/.test(agente)) return "Windows";
  if (/CrOS/.test(agente)) return "ChromeOS";
  if (/Macintosh|Mac OS X/.test(agente)) return "macOS";
  if (/Linux/.test(agente)) return "Linux";
  return null;
}

function lerSessao() {
  return {
    navegador: identificarNavegador(navigator.userAgent),
    sistema: identificarSistema(navigator.userAgent, navigator.maxTouchPoints),
    janela: `${window.innerWidth} × ${window.innerHeight}`,
    idioma: navigator.language,
    online: navigator.onLine,
  };
}

export function useSessao() {
  const [sessao, setSessao] = useState(lerSessao);
  const [ip, setIp] = useState<IpSessao>({ estado: "carregando" });
  useEffect(() => {
    let ativo = true;
    void consultarIpSessao().then(resultado => { if (ativo) setIp(resultado); });
    return () => { ativo = false; };
  }, []);
  useEffect(() => {
    const atualizar = () => setSessao(lerSessao());
    const eventos = ["resize", "online", "offline", "languagechange"];
    eventos.forEach(evento => window.addEventListener(evento, atualizar));
    atualizar();
    return () => eventos.forEach(evento => window.removeEventListener(evento, atualizar));
  }, []);
  return { ...sessao, ip };
}
