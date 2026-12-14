# Artérias — acervo e fontes

Projeto de 2019 desenvolvido por Dodô Carreira, Maiana Perdomo, Gabriel Gariba e Fran Bitten durante uma imersão artística no Atelier Digital do O Sítio, em Florianópolis. Contexto de criação, ano, colaboração e atuação de Dodô como mentor de tecnologia informados por ele em 14/12/2026.

## Vídeos preservados

- `arterias-instagram-BvER_eClv4d.mp4`: registro publicado por Gabriel Gariba em 16/03/2019, 640 × 640, aproximadamente 60 segundos, com áudio.
- `arterias-instagram-BvH1UvIlbm4.mp4`: registro publicado por Gabriel Gariba em 17/03/2019, 640 × 358, aproximadamente 57 segundos, com áudio.
- `sentidos-e-conexoes-teaser-vimeo-331786678.mp4`: teaser da exposição coletiva publicado pelo O Sítio, 1920 × 1080, aproximadamente 91 segundos, com áudio. Inclui outras obras e o processo de criação, além de Artérias.

São cópias disponibilizadas pelas plataformas, não arquivos de câmera. As cópias de preservação ficam fora de `public/` e são ignoradas pelo Git para evitar duplicar os vídeos no repositório. Inclua esta pasta no backup pessoal; um push não preserva esses MP4s. Os metadados brutos `*.info.json`, com URLs temporárias, também são ignorados. `video-metadados.json` conserva títulos, descrições, autores e datas disponibilizados pelas fontes.

O site reproduz os três vídeos localmente, em `public/videos/instalacoes/arterias/`. Os registros do Instagram mantêm os fluxos de áudio e vídeo baixados, com o índice do MP4 no início para reprodução progressiva. O teaser tem uma versão H.264/AAC em 720p. Nenhum vídeo inicia automaticamente.

## Imagens

- `arterias-gabriel-gariba.gif`: animação encontrada na página específica de Artérias no portfólio de Gabriel Gariba, com 147 quadros, 576 × 348 pixels e repetição contínua. A cópia integral aparece na quarta posição da galeria, em `public/images/instalacoes/arterias/corpo-em-movimento.gif`.
- `arterias-portfolio-gabriel-gariba.jpg`: imagem estática identificada como Artérias no portfólio de Gabriel Gariba. Retirada da galeria em favor do GIF; a versão WebP anterior também foi movida para este acervo. A fonte não informa fotógrafo nem data de captura; 2024 no endereço indica a pasta de publicação, não o ano da obra.
- `arterias-galeria-atelier-digital.jpg`: imagem de Artérias publicada na galeria do Atelier Digital como miniatura do teaser de Sentidos e Conexões. Mantida no site somente como capa do terceiro vídeo, sem repetir como item independente.
- As miniaturas originais fornecidas pelas plataformas acompanham os vídeos no acervo.
- `public/images/instalacoes/arterias/corpo-e-projecao.webp`: fotograma do primeiro Instagram aos 40 s.
- `public/images/instalacoes/arterias/gesto-e-trama.webp`: fotograma do segundo Instagram aos 33,333333 s. Retirado como item independente da galeria; mantido somente como capa do primeiro vídeo.

A galeria do Atelier foi examinada: imagens de Tramas, Experimental III, outras instalações e imagens sem identificação segura não foram atribuídas a Artérias. Não foi encontrado um álbum adicional de fotografias da obra.

Por solicitação de Dodô em 14/12/2026, as legendas públicas das duas imagens extraídas dos vídeos passaram a ser apenas “Corpo e projeção · 2019.” e “Gesto e trama · 2019.”. Os instantes de extração e as fontes continuam documentados aqui e no manifesto. Os links de Instagram e Vimeo foram retirados da página de Artérias e preservados abaixo. Este acervo fica fora de `public/` e não integra o build do site.

## Fontes

- [Atelier Digital — O Sítio](https://www.ositio.com.br/atelier-digital): contexto do espaço, galeria e incorporação do teaser.
- [Exposição Sentidos e Conexões](https://www.ositio.com.br/aconteceu-aqui/exposio-sentidos-e-conexes): datas de 15 a 30/03/2019, 3º Encontro de Criação Colaborativa em Arte e Tecnologia e lista de participantes. A lista inclui Evandro Carreira, Maiana Perdomo, Gabriel Gariba e Fran Bitten, sem dividir os créditos por obra.
- [Instagram — 16/03/2019](https://www.instagram.com/p/BvER_eClv4d/): a legenda identifica Artérias e sua participação em Sentidos e Conexões.
- [Instagram — 17/03/2019](https://www.instagram.com/p/BvH1UvIlbm4/): segundo registro enviado por Dodô.
- [Teaser no Vimeo](https://vimeo.com/331786678): vídeo da exposição coletiva.
- [Portfólio de Gabriel Gariba](https://gabrielgariba.com.br/): imagem identificada pelo título Artérias.
- [Artérias no portfólio de Gabriel Gariba](https://gabrielgariba.com.br/project/arterias/): fonte do GIF. A página exibe 2018; mantemos 2019 no site de Dodô conforme seu relato e as datas confirmadas da exposição.
- [GIF original](https://gabrielgariba.com.br/wp-content/uploads/2024/01/a21dab77623435.5c8d01dce56a6.gif): arquivo preservado integralmente.
- [Vídeo incorporado no portfólio de Gariba](https://vimeo.com/324817160): referência adicional encontrada na página do projeto; não foi incluída na galeria.

A página também incorpora um teaser de inauguração do Atelier de 2017 (`Db4rs94Jlu0`), que não foi confundido com a exposição de 2019.

O conteúdo em português, inglês e espanhol está em `src/data/instalacoes.ts`. Dimensões, tamanhos, SHA-256, fontes e transformações estão em `manifesto.json`.

A galeria final tem cinco itens: os três vídeos, o GIF de Gabriel Gariba e a imagem Corpo e projeção.
