# Painéis do portfólio

A sessão fica em `src/components/CabecalhoSite/SessaoCabecalho.tsx`; visitas, commits e sinal visual ficam em `src/components/PaineisLaterais/`, separados da navegação e da cena R3F. Os textos ficam em `src/i18n/paineis.ts` (pt/en/es).

## Sessão e GitHub

A sessão lê navegador/sistema, tamanho da janela e estado de rede localmente. O cabeçalho mostra “Sua sessão”, estado de conexão, navegador/sistema e o seletor do idioma (pt/en/es), sempre acessível mesmo com os detalhes fechados. Um botão com `aria-expanded` e `aria-controls` expande a ficha de IP, navegador, sistema e janela no próprio fluxo da página. Em telas menores, a sessão ocupa uma linha abaixo da identidade. D/OS permanece como assinatura discreta junto ao nome; a coluna lateral contém apenas commits e sinal visual. O IP é consultado em `GET /sessao`, no mesmo Worker das visitas, e mostrado apenas no painel da própria pessoa. A resposta usa `Cache-Control: private, no-store`; o IP permanece só em memória no React, sem localStorage/sessionStorage ou gravação no D1. Esse endpoint também devolve o país aproximado de `request.cf.country`, funciona independentemente do banco e não incrementa a contagem. IP e país dessa consulta ficam somente em memória. Usa `CF-Connecting-IP` (ou `CF-Connecting-IPv6` quando houver Pseudo IPv4), sem confiar em `X-Forwarded-For`. A configuração `VITE_VISITAS_URL` também define a origem de `/sessao`; sem ela, aparece “Não conectado”. A identificação pelo user agent é aproximada; navegadores podem se apresentar como Chrome/Safari.

O idioma inicial segue esta ordem: escolha manual salva, português quando o país é `BR`, idioma suportado preferido do navegador, português como padrão final. Sem escolha salva, a inicialização compartilha a consulta de `/sessao` com o painel e espera até 1,5 segundo antes de montar a interface, evitando mostrar inglês e trocá-lo depois. Se a localização falhar, estiver ausente ou demorar mais que o limite, usa o navegador; uma resposta tardia não altera os textos já exibidos. A escolha automática não é gravada como preferência. Alterações manuais continuam salvas em `dodo.portfolio.locale`; se o armazenamento estiver bloqueado, valem durante a visita.

`src/servicos/github.ts` descobre automaticamente os oito repositórios públicos de `@dodocinho` com push mais recente, usando a [listagem de repositórios do GitHub](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user). Todos os projetos públicos são elegíveis, incluindo forks; não há uma lista fixa ligada ao portfólio. O limite de oito mantém a consulta em até nove requisições. Busca quatro commits da branch padrão de cada repositório, ordena pelas datas dos commits e mostra os quatro mais recentes desse conjunto. Não é um histórico completo de todas as branches ou contribuições pessoais. Não usa token, não armazena e-mails de autores e não consulta os detalhes de cada commit. Mensagens dos commits permanecem no idioma original.

Cache por 15 minutos no navegador, compartilhado entre montagens do React. Falhas usam uma espera de cinco minutos; dados antigos ou parciais recebem indicação na interface. Não há polling. A API pública pode limitar requisições; a falha não bloqueia o site. O IP da conexão é visível ao GitHub, como em qualquer acesso direto ao serviço.

O “Sinal visual” é decorativo: 33 barras têm alturas calculadas com seno e cosseno e oscilam por CSS, em ciclos alternados de 3,2 segundos. Não lê microfone, áudio, visitas ou atividade do computador. A animação respeita a preferência de movimento reduzido e o painel fica oculto em telas de até 760 px.

## Integração de visitas

**Worker e D1 publicados em 14/12/2026.** GitHub Pages continua servindo o site. O Worker `dodo-portfolio-visitas` recebe `GET /visitas` e `POST /visitas`; o banco D1 de mesmo nome persiste os registros. A URL pública é `https://dodo-portfolio-visitas.dodocinho-carreira.workers.dev/visitas`.

- Uma sessão usa um UUID aleatório por aba, salvo em `sessionStorage`, válido por 30 minutos. Uma navegação que comece depois desse prazo cria outra sessão. Não tenta reconhecer pessoas ou dispositivos entre abas.
- O POST envia apenas `{ "sessao": "UUID" }`. Não envia página, referência, idioma ou dados da ficha do navegador. O servidor armazena um hash do UUID, hora e país/cidade aproximados de `request.cf`.
- Não grava IP, user agent, e-mail ou coordenadas no D1. Logs do Worker estão desativados na configuração. A infraestrutura Cloudflare recebe o IP para atender a conexão; esta implementação não promete ausência de registros do provedor.
- Inserção idempotente e trigger SQL evitam contar novamente o mesmo identificador, inclusive em recargas ou tentativas concorrentes.
- DNT e Global Privacy Control impedem o POST. O navegador ainda pode consultar os totais e exibir seu próprio IP com GET, sem registrar visita. Desenvolvimento também usa só GET, salvo ativação explícita para o banco local.
- O total é de **sessões registradas**, não pessoas únicas. Bloqueadores, falta de JavaScript e falhas de rede reduzem a contagem. Abas distintas podem compartilhar sessionStorage ao serem duplicadas pelo navegador.
- A resposta pública inclui total acumulado, 24 faixas horárias (a atual ainda parcial) e quatro sessões das últimas 24 horas. Horários individuais são arredondados para a hora e não expõem identificadores. Localização ausente é indicada como desconhecida. O gráfico não contém dados inventados.
- Limpeza diária remove sessões com mais de 48 horas e faixas horárias com mais de 30 dias. O total acumulado e os totais por país/cidade permanecem, sem expiração automática. O cron precisa estar ativo na publicação.
- O endpoint é público. A lista de origens restringe navegadores, mas **não autentica** requisições externas. O binding `LIMITE_VISITAS` limita GET/POST de `/visitas` a aproximadamente 60 chamadas por minuto por conexão em cada localidade da Cloudflare. A chave é um hash diário do IP fornecido pela Cloudflare, usado apenas no limitador e nunca gravado no D1. Excesso retorna 429 com `Retry-After: 60`; falha do limitador retorna 503 sem gravar. O limite reduz abuso, mas não torna o contador resistente a fraude distribuída. O ambiente local não precisa desse binding.

## Histórico de origem

A migração `0002_origens_visitas.sql` cria `origens_visitas`, com apenas `pais`, `cidade` e `total`. Um trigger soma uma visita à combinação país/cidade quando uma sessão nova é inserida. A mesma transação grava sessão, total geral, faixa horária e origem; recargas ignoradas não somam novamente. Apagar sessões não reduz esse histórico. Não há IP, identificador de sessão ou horário individual nessa tabela.

Os totais por país são calculados somando suas cidades, incluindo sessões sem cidade identificada. A chave usa país + cidade: nomes iguais em países diferentes permanecem separados. Valores desconhecidos usam string vazia na chave do banco e voltam como `null` na API.

`GET /visitas` e a resposta do POST agora também incluem `origens`:

- `total`: quantidade de sessões representadas no histórico de origem, incluindo localização desconhecida;
- `paises`: até dez países com mais sessões, com `pais` e `total`;
- `cidades`: até dez combinações com mais sessões, com `pais`, `cidade` e `total`.

O limite vale apenas para o resumo da API; todas as combinações continuam no banco. Além dos acessos recentes, o painel mostra o histórico acumulado em listas por país e por cidade, com até dez entradas em cada uma e contagens de sessões. Nomes de países e rótulos acompanham pt/en/es; cidades aparecem com seu país para distinguir nomes iguais. Localizações desconhecidas, histórico vazio e histórico que cobre apenas parte do total têm indicações próprias. O cliente valida os dados de origem antes de exibi-los. Para consultar o histórico completo no D1:

```sql
SELECT NULLIF(pais, '') AS pais, SUM(total) AS total
FROM origens_visitas GROUP BY pais ORDER BY total DESC;

SELECT NULLIF(pais, '') AS pais, NULLIF(cidade, '') AS cidade, total
FROM origens_visitas ORDER BY total DESC, pais, cidade;
```

Ao atualizar um banco existente, a migração aproveita as sessões ainda disponíveis, sem alterar o total geral. A origem de sessões apagadas **antes** dessa migração não pode ser recuperada; por isso `origens.total` pode ser menor que `total`. As migrações são aplicadas uma vez pelo Wrangler. Aplicar a nova migração antes de publicar a versão atualizada do Worker.

## Testar sem publicar

Os testes do contrato e do SQL usam Node 22.13+ (SQLite embutido):

```sh
node --test integracoes/visitas/worker.test.mjs
```

A integração também foi verificada com Wrangler 4.173.0 e D1 local, incluindo registro pelo navegador, recarga e preferências DNT/GPC. Para testes de escrita, use o banco local; a configuração principal agora aponta para produção.

Para executar o Worker no ambiente local com Wrangler 4:

```sh
cd integracoes/visitas
npx wrangler@4 d1 migrations apply dodo-portfolio-visitas-local --local --env local
npx wrangler@4 dev --env local --port 8787
```

Copie `.env.example` para `.env.local` na raiz e configure:

```dotenv
VITE_VISITAS_URL=http://localhost:8787/visitas
VITE_REGISTRAR_VISITAS_EM_DEV=true
```

Reinicie `npm run dev`. O D1 local fica em `.wrangler/`, ignorado pelo Git. Não aponte a opção de registro em desenvolvimento para o banco de produção. Sem a URL, o painel diz que o contador não está conectado; uma falha de rede não vira total zero.

## Publicação de produção

Banco e Worker ativados em 14/12/2026:

1. Autorizado o Wrangler para Workers e D1 na conta do portfólio.
2. Criado `dodo-portfolio-visitas`, ID `3959db8e-918f-45bd-b593-713bbd1c725e`, e aplicadas as migrações `0001_visitas.sql` e `0002_origens_visitas.sql`.
3. Publicado o Worker com as origens `https://dodocinho.art` e `https://dodocinho.github.io`, limitador e cron `17 4 * * *` (04:17 UTC / 01:17 em São Paulo).
4. Configurada a URL pública como padrão em `.github/workflows/main.yml`. A variável de Actions `VITE_VISITAS_URL`, quando definida, sobrescreve esse padrão; não é necessário cadastrar segredo ou token no GitHub.

Para atualizar o serviço, execute em `integracoes/visitas`:

```sh
npx wrangler@4.173.0 d1 migrations apply dodo-portfolio-visitas --remote --env=""
npx wrangler@4.173.0 deploy --env=""
```

O deploy do Worker é separado do deploy do site. Depois de cada publicação, verificar POST/GET, CORS e a contagem persistente. Ao definir CSP, permitir a origem do Worker em `connect-src`.

### Preparação de produção em 14/12/2026

- Confirmado o redirecionamento de `https://dodocinho.github.io/` para `https://dodocinho.art/`; ambas as origens estão na configuração do Worker.
- Adicionado e validado o binding de limitação de requisições. Os 11 testes do serviço passaram, e `wrangler deploy --dry-run --env=""` reconhece D1, limitador e origens.
- O acesso `d1:write` foi autorizado pelo titular. O Worker foi publicado na versão `e065c3b3-2ed1-4e1d-b06d-aeb46850431b`.
- A publicação inicial incluiu o painel de visitas. A atualização seguinte acrescenta o histórico acumulado e os painéis de sessão, commits e sinal visual. O arquivo de projetos e a nova navegação continuam como alterações locais separadas.

Referências: [GitHub — commits](https://docs.github.com/en/rest/commits/commits), [limites da API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [Cloudflare D1](https://developers.cloudflare.com/d1/get-started/), [metadados de Request](https://developers.cloudflare.com/workers/runtime-apis/request/), [cabeçalhos de IP](https://developers.cloudflare.com/fundamentals/reference/http-headers/).
