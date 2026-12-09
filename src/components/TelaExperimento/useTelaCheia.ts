import { useEffect, useState, type RefObject } from "react";

export function useTelaCheia(
  screenRef: RefObject<HTMLElement | null>,
  toggleRef: RefObject<HTMLButtonElement | null>,
) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const screen = screenRef.current;
    function onFullscreenChange() {
      setExpanded(document.fullscreenElement === screen);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (document.fullscreenElement === screen) void document.exitFullscreen().catch(() => {});
    };
  }, [screenRef]);

  useEffect(() => {
    const screen = screenRef.current;
    if (!expanded || !screen) return;

    // O mesmo conteúdo fica acessível em tela cheia nativa ou expandida no navegador.
    const siblings = new Map<HTMLElement, boolean>();
    let ancestor: HTMLElement = screen;
    while (ancestor.parentElement) {
      for (const sibling of ancestor.parentElement.children) {
        if (sibling instanceof HTMLElement && sibling !== ancestor) {
          siblings.set(sibling, sibling.inert);
          sibling.inert = true;
        }
      }
      if (ancestor.parentElement === document.body) break;
      ancestor = ancestor.parentElement;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const toggle = toggleRef.current;
    toggle?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.fullscreenElement) {
        event.preventDefault();
        setExpanded(false);
      }
      if (event.key !== "Tab" || !screen) return;
      const focusable = [...screen.querySelectorAll<HTMLElement>("button, a[href], input, select, iframe, video[controls], [tabindex='0']")]
        .filter((element) => !element.matches(":disabled") && element.getClientRects().length);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    // Os experimentos locais têm seu próprio documento: Escape também deve
    // fechar o painel expandido quando o foco estiver dentro do iframe.
    const frames = new Map<HTMLIFrameElement, Document | null>();
    function conectarFrames() {
      if (!screen) return;
      const atuais = new Set(screen.querySelectorAll("iframe"));
      frames.forEach((doc, frame) => {
        if (!atuais.has(frame)) {
          doc?.removeEventListener("keydown", onKeyDown);
          frame.removeEventListener("load", conectarFrames);
          frames.delete(frame);
        }
      });
      atuais.forEach(frame => {
        if (!frames.has(frame)) frame.addEventListener("load", conectarFrames);
        const anterior = frames.get(frame);
        const doc = frame.contentDocument;
        if (doc !== anterior) {
          anterior?.removeEventListener("keydown", onKeyDown);
          doc?.addEventListener("keydown", onKeyDown);
        }
        frames.set(frame, doc);
      });
    }
    conectarFrames();
    const observer = new MutationObserver(conectarFrames);
    observer.observe(screen, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      frames.forEach((doc, frame) => {
        frame.removeEventListener("load", conectarFrames);
        doc?.removeEventListener("keydown", onKeyDown);
      });
      siblings.forEach((inert, element) => { element.inert = inert; });
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (toggle?.isConnected) toggle.focus({ preventScroll: true });
    };
  }, [expanded, screenRef, toggleRef]);

  async function toggleFullscreen() {
    const screen = screenRef.current;
    if (!screen) return;
    if (expanded) {
      if (document.fullscreenElement === screen) await document.exitFullscreen().catch(() => {});
      else setExpanded(false);
      return;
    }
    try {
      await screen.requestFullscreen();
    } catch {
      // Safari móvel e embeds podem não permitir a API de tela cheia.
      setExpanded(true);
    }
  }

  return { expanded, toggleFullscreen };
}
