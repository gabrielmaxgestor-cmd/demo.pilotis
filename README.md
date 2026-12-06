# Maxtrix · Demonstração do sistema de gestão

Versão **independente e autocontida** do sistema de gestão, para apresentação pública da Maxtrix.

- **Sem banco de dados e sem backend.** Tudo roda em memória no navegador; ao recarregar, os dados voltam ao início.
- **Dados 100% fictícios** (empresa "Construtora Alvorada"). Nenhum dado, nome, valor, configuração ou credencial da Pilotis ou de outro cliente.
- **Tour guiado** por todos os módulos, com "a dor" e "como o sistema resolve" em cada um.
- **Mesma interface e mesmas regras de negócio** do sistema original: confirmar orçamento gera obra, parcelas e checklist; receber parcela gera lançamento; etc.

## Como rodar

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # gera a pasta dist/
npm run preview    # testa o build
npm run smoke      # teste de fumaça das regras de negócio contra o banco em memória
```

## Como publicar

A pasta `dist/` é um site estático. Funciona em Vercel (`vercel.json` incluído), Netlify e Cloudflare Pages (`public/_redirects` incluído).
O app usa rotas como `/obras` e `/financeiro`, então o host precisa redirecionar qualquer caminho para `index.html`.
Publique na raiz de um domínio ou subdomínio (ex.: `demo.maxtrix.com.br`).

## O que ajustar

| O quê | Onde |
|---|---|
| Link do botão "Quero um sistema assim" (site ou WhatsApp) | `src/demo/config.ts` |
| Textos do tour (dor, solução, experimente) | `src/demo/tourSteps.ts` |
| Dados fictícios (clientes, obras, financeiro, equipe...) | `src/demo/seed.ts` |
| Barra superior, boas-vindas e cartão do tour | `src/demo/DemoLayer.tsx` |

## Como funciona por dentro

- `src/demo/firestore.ts` é um emulador em memória da API do Firestore. O Vite troca `firebase/firestore` por ele (`vite.config.ts` e `tsconfig.json`), então a lógica de negócio original continua intacta.
- `src/demo/api.ts` simula o servidor: a IA Operacional responde com cálculos reais sobre os dados fictícios (sem modelo de linguagem externo). PNCP, relatório PDF ao cliente, anexos e notificações respondem "indisponível na demonstração".
- Datas dos dados fictícios são sempre relativas ao dia em que a página é aberta.

## Não está nesta versão (de propósito)

Login, troca de senha, banco de dados, armazenamento de arquivos, notificações push, busca de licitações no PNCP e relatórios em PDF enviados ao cliente.
