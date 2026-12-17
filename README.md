# NRT Mediações — demonstração local

Site estático em português brasileiro para a NRT Mediações. O projeto usa a identidade azul-marinho e dourada do logotipo fornecido e toma o [site da WNR Consultoria](https://consultoriawnr.com.br/) como referência de categoria. A composição, o texto e as interações são próprios; números, resultados e depoimentos da WNR não foram reutilizados.

## Abrir

Para ver a cena 3D, execute `python -m http.server 4174` nesta pasta e acesse `http://127.0.0.1:4174/`. Ao abrir `index.html` diretamente, o navegador pode bloquear módulos locais; a foto estática da balança assume a abertura. Não há build nem instalação obrigatória. O projeto não foi publicado.

## Verificação local

Em 16/12/2026 a página passou por uma bateria automática num Chrome real (via DevTools Protocol), em 1440 e 390 px: cena 3D, ícones, menu do celular, áreas de toque de 44 px, ausência de rolagem horizontal, pré-análise completa até o link do WhatsApp e console sem erros. Layouts de 1024 e 768 px conferidos por captura. As capturas antigas do inspetor de design ficam em `.taste-skill/`.

## Design (v3, "instrumento de aferição", 16/12/2026)

O site se comporta como um instrumento de precisão que calibra um contrato. Paleta: abismo `#010C1E`, marinho `#021B3A`, aço `#0B2547`, ouro `#D9B566`, ouro vivo `#F2D48C`, marfim `#F3EFE7`. Tipos: EB Garamond (títulos) e Montserrat (texto). Tudo num só arquivo, `assets/css/estilo.css`.

- `assets/js/cena-balanca.js` — balança 3D (Three.js) com holofote, feixe de luz visível, sombras, brilho dourado (bloom), poeira no feixe; equilibra-se com a rolagem, mostra a inclinação ao vivo em graus e reduz a qualidade sozinha em aparelho fraco.
- `assets/js/efeitos.js` — rolagem suave (Lenis, só mouse/trackpad), luz que segue o cursor, títulos que sobem palavra por palavra, cartões com borda que acende sob o cursor e relevo 3D, botões magnéticos, paralaxe nas fotos, linha das etapas com contador, contrato que se ergue sobre a mesa, lema que se enche de ouro.
- `assets/js/site.js` — menu, topo de vidro, notas do contrato, carrossel no celular e pré-análise.
- `assets/img/icone-*.webp` — 8 ícones 3D (ouro e esmalte marinho) gerados com IA em fundo verde e recortados; originais em `assets/img/bruto/icones/`. Flutuam com sombra que acompanha o movimento, entram com efeito de mola e giram em 3D sob o cursor. Aparecem no painel de resumo, nos cartões de contrato e nas opções da pré-análise.
- Entrada da abertura: a câmera chega de longe enquanto o holofote acende, a balança balança e um mostrador graduado gira no chão, acendendo quando ela se equilibra. O texto entra em sequência e um indicador convida a rolar.
- Tudo respeita `prefers-reduced-motion`; sem JavaScript ou sem WebGL a página continua completa (foto da balança no lugar da cena).

## Skills de UI/UX instaladas

Em `.claude/skills/`, a partir do artigo da Snyk sobre skills para engenheiros de UI/UX. Origem, commit e o que foi deixado de fora estão em `.claude/skills/FONTES.md`. Usadas nesta versão: `frontend-design` (direção e plano antes do código), `ui-ux-pro-max` (sistema de design para serviço jurídico-financeiro), `web-design-guidelines` (auditoria Vercel) e as diretrizes de acessibilidade do AccessLint.

## Conteúdo e funcionamento

- Abertura com proposta de valor, WhatsApp, preparação dos dados básicos e condições do atendimento (avaliação inicial gratuita, horário, 0800).
- Balança 3D da marca, iluminada e ligada à rolagem, com foto alternativa para WebGL indisponível e movimento reduzido. O 3D usa Three.js local, com licença em `assets/vendor/three/LICENSE`; a rolagem suave usa Lenis local (`assets/vendor/lenis/`).
- Etapas de análise e mediação, contrato ilustrativo com itens interativos, modalidades de crédito e dúvidas frequentes.
- Preparação da conversa: o visitante informa dados básicos e revisa a mensagem antes de enviá-la pelo WhatsApp. O site não calcula nem apresenta um diagnóstico; a avaliação é feita por um consultor.
- Página de privacidade em versão demonstrativa; deve ser validada com a operação real da NRT antes da publicação.
- Layout para computador, tablet e celular, com navegação por teclado, estado de foco, redução de movimento e contato fixo no celular.

## Materiais

- `assets/img/logo-original.png`: logotipo enviado pelo cliente. `logo-completo.webp`, `monograma.webp` e ícones são derivados para uso no site.
- `assets/img/etapa-envio.webp`, `etapa-analise.webp`, `etapa-acordo.webp`, `sobre-escritorio.webp`, `pre-analise.webp` e o fundo de `og.jpg`: geradas no ChatGPT em 16/12/2026 a partir de `PROMPTS-IMAGENS.md` (originais em `assets/img/bruto/chatgpt/`; `justica-extra.jpg` ficou sem uso). O logo do `og.jpg` é aplicado por código.
- `assets/img/balanca.webp`, `contrato.webp`, `mediacao.webp`, `chaves.webp`, `arquivo.webp` e `fechamento.webp`: imagens de ambientação **geradas**, sem representar local, equipe ou casos reais da empresa. Originais em `assets/img/bruto/`.
- Fontes EB Garamond e Montserrat em `assets/fonts/`, servidas localmente.
- CNPJ e canais recebidos no briefing: 68.390.516/0001-23; 0800 2020 176; WhatsApp (11) 95138-1479; nrtmediacoes@gmail.com.

As fontes de pesquisa, os limites de verificação e a estratégia estão em `RESEARCH.md`. `PRODUCT.md` registra o que deve continuar verdadeiro em futuras alterações.

## Confirmar antes de publicar

1. Modalidades de contrato atendidas, abrangência geográfica e prazos da análise.
2. **Confirmado pelo cliente em 15/12/2026:** análise inicial sem custo; atendimento de segunda a sexta, das 9h às 18h; o 0800 recebe ligações de fixo e celular.
   **Atualizado pelo responsável em 17/12/2026:** a conversa inicial com o consultor começa com dados básicos; documentos para revisão completa são solicitados após a contratação. O resultado, inclusive quando não há sinais de cobrança questionável, é informado pelo WhatsApp.
3. Política de privacidade operacional, incluindo documentos recebidos, compartilhamento e retenção.
4. Domínio definitivo para `canonical`, `og:image` com URL absoluta e ferramentas de medição, se desejadas.
5. Fotos, casos e avaliações próprios para reforçar a prova de confiança sem inventar resultados.
6. **Textos de conversão de 16/12/2026 a confirmar com a NRT:** (a) as condições do serviço são apresentadas antes de qualquer contratação, sem custo para quem não seguir; (b) o atendimento é todo a distância (WhatsApp, 0800, e-mail), sem necessidade de ir a um escritório; (c) nenhuma medida é tomada em nome do cliente sem a autorização dele.
7. **Credibilidade que só a NRT pode fornecer** (nada disso foi inventado no site): domínio próprio .com.br e e-mail no domínio no lugar do Gmail; avaliações reais (Google Meu Negócio); fotos reais da equipe ou do escritório; endereço, se houver atendimento presencial; tempo de atuação.
