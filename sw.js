// Guarda a página no celular, para abrir na rua sem internet. Com internet, usa sempre a versão nova.
const GUARDADA = "captura";
const ARQUIVOS = ["./", "captura.js", "revelador.js", "captura.css", "manifest.webmanifest", "icone.svg"];

self.addEventListener("install", (evento) => {
  self.skipWaiting();
  evento.waitUntil(caches.open(GUARDADA).then((guardada) => guardada.addAll(ARQUIVOS)));
});

self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (evento) => {
  // as chamadas ao servidor ficam de fora: guardar uma resposta mostraria dados velhos
  const daPagina = evento.request.url.startsWith(self.registration.scope);
  if (evento.request.method === "GET" && daPagina) evento.respondWith(responder(evento.request));
});

async function responder(pedido) {
  const guardada = await caches.open(GUARDADA);
  try {
    const resposta = await fetch(pedido);
    if (resposta.ok) await guardada.put(pedido, resposta.clone());
    return resposta;
  } catch (erro) {
    const antiga = await guardada.match(pedido, { ignoreSearch: true, ignoreVary: true });
    if (antiga) return antiga;
    throw erro;
  }
}
