import { useEffect } from "react";
import { useLocation } from "react-router";

const enderecosLegados: Record<string, string> = {
  "/projects/shaderslab": "/projects/shaderslab/index.html",
  "/projects/shadervegas": "/projects/shadervegas/index.html",
};

export default function RotasExperimentosLegados() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    const destino = enderecosLegados[pathname];
    if (destino) window.location.replace(`${destino}${search}${hash}`);
  }, [pathname, search, hash]);
  return null;
}
