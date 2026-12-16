# NRT Mediações — demonstração local

Site estático em português brasileiro para a NRT Mediações. O projeto usa a identidade azul-marinho e dourada do logotipo fornecido e toma o [site da WNR Consultoria](https://consultoriawnr.com.br/) como referência de categoria. A composição, o texto e as interações são próprios; números, resultados e depoimentos da WNR não foram reutilizados.

## Abrir

Para ver a cena 3D, execute `python -m http.server 4174` nesta pasta e acesse `http://127.0.0.1:4174/`. Ao abrir `index.html` diretamente, o navegador pode bloquear módulos locais; a foto estática da balança assume a abertura. Não há build nem instalação obrigatória. O projeto não foi publicado.

## Verificação local

A página principal foi inspecionada em 1440, 768 e 390 px; a página de privacidade, em 1440 e 390 px. As capturas e os relatórios estão em `.taste-skill/inspect/` e `.taste-skill/inspect-privacidade/`. O menu mobile e a pré-análise foram testados no navegador até a geração do resumo e do link para o WhatsApp; nenhuma mensagem foi enviada.

## Conteúdo e funcionamento

- Abertura com proposta de valor, WhatsApp e 0800.
- Balança 3D da marca, iluminada e ligada à rolagem, com foto alternativa para WebGL indisponível, movimento reduzido e economia de dados. O 3D usa Three.js local, com licença em `assets/vendor/three/LICENSE`.
- Etapas de análise e mediação, contrato ilustrativo com itens interativos, modalidades de crédito e dúvidas frequentes.
- Pré-análise guiada: as respostas permanecem no navegador até o visitante optar por abrir a mensagem no WhatsApp. A soma exibida é informativa e não representa economia ou cobrança indevida.
- Página de privacidade em versão demonstrativa; deve ser validada com a operação real da NRT antes da publicação.
- Layout para computador, tablet e celular, com navegação por teclado, estado de foco, redução de movimento e contato fixo no celular.

## Materiais

- `assets/img/logo-original.png`: logotipo enviado pelo cliente. `logo-completo.webp`, `monograma.webp` e ícones são derivados para uso no site.
- `assets/img/balanca.webp`, `contrato.webp`, `mediacao.webp`, `chaves.webp`, `arquivo.webp` e `fechamento.webp`: imagens de ambientação **geradas**, sem representar local, equipe ou casos reais da empresa. Originais em `assets/img/bruto/`.
- Fontes EB Garamond e Montserrat em `assets/fonts/`, servidas localmente.
- CNPJ e canais recebidos no briefing: 68.390.516/0001-23; 0800 2020 176; WhatsApp (11) 95138-1479; nrtmediacoes@gmail.com.

As fontes de pesquisa, os limites de verificação e a estratégia estão em `RESEARCH.md`. `PRODUCT.md` registra o que deve continuar verdadeiro em futuras alterações.

## Confirmar antes de publicar

1. Modalidades de contrato atendidas, abrangência geográfica e prazos da análise.
2. Condições de cobrança da análise inicial, horários de atendimento, funcionamento do 0800 e eventual fluxo com advogados habilitados. Esses dados ainda não foram confirmados no briefing disponível.
3. Política de privacidade operacional, incluindo documentos recebidos, compartilhamento e retenção.
4. Domínio definitivo para `canonical`, `og:image` com URL absoluta e ferramentas de medição, se desejadas.
5. Fotos, casos e avaliações próprios para reforçar a prova de confiança sem inventar resultados.
