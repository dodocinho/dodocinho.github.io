import { useEffect, useRef, type ReactNode } from "react";
import "./CabecalhoPagina.css";

type CabecalhoPaginaProps = { caminho: string; titulo: ReactNode; descricao?: string; numero?: string };
export default function CabecalhoPagina({ caminho, titulo, descricao, numero }: CabecalhoPaginaProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true });
    if (matchMedia("(max-width: 760px)").matches) tituloRef.current?.scrollIntoView({ block: "start" });
  }, []);
  return (
    <header className="page-intro">
      <p className="page-intro__path">{caminho}</p>
      <h2 ref={tituloRef} tabIndex={-1}>{numero && <span className="page-intro__number">{numero}</span>}<span>{titulo}</span></h2>
      {descricao && <p className="page-intro__description">{descricao}</p>}
    </header>
  );
}
