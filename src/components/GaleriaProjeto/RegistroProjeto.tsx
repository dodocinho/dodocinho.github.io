import { useEffect, useRef, useState, type ReactNode } from "react";
import { textoProjeto, type MidiaProjeto } from "../../data/midias";
import { useLocale } from "../../i18n/useLocale";

type RegistroProjetoProps = { midia: MidiaProjeto; navegacao?: ReactNode };

function ConteudoMidia({ midia }: { midia: MidiaProjeto }) {
  const { locale, messages } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    return () => { video?.pause(); };
  }, []);
  const [erro, setErro] = useState(false);
  const descricao = textoProjeto(midia.textoAlternativo, locale);
  return (
      erro ? <div className="project-gallery__error" role="alert">{messages.installation.mediaError}</div>
        : midia.tipo === "foto"
          ? <img src={midia.src} alt={descricao} decoding="async" onError={() => setErro(true)} />
          : midia.provedor === "vimeo"
          ? <iframe
              src={`https://player.vimeo.com/video/${midia.vimeoId}?dnt=1&title=0&byline=0&portrait=0&transparent=0`}
              title={descricao} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin" onError={() => setErro(true)}
            />
          : midia.provedor === "youtube"
          ? <iframe
              src={`https://www.youtube-nocookie.com/embed/${midia.youtubeId}?rel=0`}
              title={descricao} loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin" onError={() => setErro(true)}
            />
          : <video ref={videoRef} src={midia.src} poster={midia.poster} controls playsInline preload="metadata" tabIndex={0}
              aria-label={descricao} onError={() => setErro(true)}>
              {midia.legendas?.map(legenda => (
                <track key={`${legenda.idioma}:${legenda.src}`} kind="captions" src={legenda.src}
                  srcLang={legenda.idioma} label={legenda.titulo} default={legenda.idioma === locale} />
              ))}
            </video>
  );
}

export default function RegistroProjeto({ midia, navegacao }: RegistroProjetoProps) {
  const { locale, messages } = useLocale();
  const linkExterno = midia.tipo === "video"
    ? midia.provedor === "vimeo" ? messages.installation.watchOnVimeo
      : midia.provedor === "youtube" ? messages.installation.watchOnYouTube : null
    : null;
  return (
    <figure className="project-gallery__record">
      <div className="project-gallery__media" data-type={midia.tipo}>
        <ConteudoMidia key={`${midia.id}:${midia.src}`} midia={midia} />
        {navegacao}
      </div>
      {(midia.legenda || midia.creditos || linkExterno) && (
        <figcaption>
          {midia.legenda && <span>{textoProjeto(midia.legenda, locale)}</span>}
          {midia.creditos && <small>{messages.installation.credits}: {textoProjeto(midia.creditos, locale)}</small>}
          {linkExterno && <a href={midia.src} target="_blank" rel="noopener noreferrer">{linkExterno}</a>}
        </figcaption>
      )}
    </figure>
  );
}
