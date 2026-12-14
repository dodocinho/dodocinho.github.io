export function enderecoVisitas(): string | null {
  try {
    const url = new URL(import.meta.env.VITE_VISITAS_URL ?? "");
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || (local && url.protocol === "http:")) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

