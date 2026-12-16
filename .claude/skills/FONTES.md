# Skills de terceiros instaladas neste projeto

Instaladas em 15/12/2026 a partir do artigo da Snyk "Top Claude skills para engenheiros de UI/UX"
(https://snyk.io/pt-BR/articles/top-claude-skills-ui-ux-engineers/). Cada uma foi revisada antes da cópia:
nenhum script acessa a rede, não há instruções escondidas nem caracteres invisíveis.

| Skill | Origem | Commit |
|---|---|---|
| frontend-design | github.com/anthropics/skills (`skills/frontend-design`) | c82f95b |
| web-design-guidelines | github.com/vercel-labs/agent-skills (`skills/web-design-guidelines`) | 18e8440 |
| react-best-practices | github.com/vercel-labs/agent-skills | 18e8440 |
| composition-patterns | github.com/vercel-labs/agent-skills | 18e8440 |
| react-native-skills | github.com/vercel-labs/agent-skills | 18e8440 |
| ui-ux-pro-max | github.com/nextlevelbuilder/ui-ux-pro-max-skill (sem a pasta `scripts/tests`) | 425e9b0 |
| bencium-innovative-ux-designer | github.com/bencium/bencium-claude-code-design-skill | 00261c1 |
| bencium-controlled-ux-designer | github.com/bencium/bencium-claude-code-design-skill | 00261c1 |
| accessibility-audit, -diff, -fix, -inspect, -scan | github.com/accesslint/claude-marketplace (`plugins/accesslint/skills`) | 4d9c575 |

Observações:
- As três skills de React (react-best-practices, composition-patterns, react-native-skills) vieram junto porque o artigo
  recomenda, mas este site é HTML/CSS/JS puro: elas não se aplicam aqui.
- O AccessLint original traz um servidor MCP que executa `npx -y @accesslint/mcp@latest` (baixa a versão mais nova do
  npm a cada uso). **Não foi instalado.** As skills funcionam sem ele, só sem as ferramentas `mcp__plugin_accesslint_*`.
- `web-design-guidelines` busca as regras em github.com/vercel-labs/web-interface-guidelines no momento do uso.
- `ui-ux-pro-max` roda `python scripts/search.py` sobre CSVs locais.
