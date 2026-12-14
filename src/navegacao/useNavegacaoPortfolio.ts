import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { resolverEntrada, urlEntrada } from "./rotasPortfolio";

export function useNavegacaoPortfolio() {
  const { hash } = useLocation();
  const navegar = useNavigate();
  const entrada = resolverEntrada(hash);
  useEffect(() => {
    // Um endereço desconhecido volta ao início sem criar outra entrada no histórico.
    if (entrada === null) void navegar(urlEntrada("home"), { replace: true });
  }, [entrada, navegar]);
  return entrada ?? "home";
}
