import { useEffect, useRef, useState } from "react";
import { textoInstalacao, type MidiaInstalacao } from "../../data/instalacoes";
import { useLocale } from "../../i18n/useLocale";

type RegistroInstalacaoProps = { midia: MidiaInstalacao };

export default function RegistroInstalacao({ midia }: RegistroInstalacaoProps) {
  const { locale, messages } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    return () => { video?.pause(); };
  }, []);
  const [erro, setErro] = useState(false);
  const descricao = textoInstalacao(midia.textoAlternativo, locale);
  return (
    <figure className="installation-gallery__record">
      {erro ? <div className="installation-gallery__error" role="alert">{messages.installation.mediaError}</div>
        : midia.tipo === "foto"
          ? <img src={midia.src} alt={descricao} decoding="async" onError={() => setErro(true)} />
          : <video ref={videoRef} src={midia.src} poster={midia.poster} controls playsInline preload="metadata" tabIndex={0}
              aria-label={descricao} onError={() => setErro(true)}>
              {midia.legendas?.map(legenda => (
                <track key={`${legenda.idioma}:${legenda.src}`} kind="captions" src={legenda.src}
                  srcLang={legenda.idioma} label={legenda.titulo} default={legenda.idioma === locale} />
              ))}
            </video>}
      {(midia.legenda || midia.creditos) && (
        <figcaption>
          {midia.legenda && <span>{textoInstalacao(midia.legenda, locale)}</span>}
          {midia.creditos && <small>{messages.installation.credits}: {textoInstalacao(midia.creditos, locale)}</small>}
        </figcaption>
      )}
    </figure>
  );
}
