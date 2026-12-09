import { useEffect, useRef, useState } from "react";
import { textoProjeto, type MidiaProjeto } from "../../data/midias";
import { useLocale } from "../../i18n/useLocale";

type RegistroProjetoProps = { midia: MidiaProjeto };

export default function RegistroProjeto({ midia }: RegistroProjetoProps) {
  const { locale, messages } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    return () => { video?.pause(); };
  }, []);
  const [erro, setErro] = useState(false);
  const descricao = textoProjeto(midia.textoAlternativo, locale);
  return (
    <figure className="project-gallery__record">
      {erro ? <div className="project-gallery__error" role="alert">{messages.installation.mediaError}</div>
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
          {midia.legenda && <span>{textoProjeto(midia.legenda, locale)}</span>}
          {midia.creditos && <small>{messages.installation.credits}: {textoProjeto(midia.creditos, locale)}</small>}
        </figcaption>
      )}
    </figure>
  );
}
