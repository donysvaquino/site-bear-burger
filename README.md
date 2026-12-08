# Smoke & Patty — landing page de hamburgueria (projeto fictício)

Landing page de uma **hamburgueria fictícia** criada como projeto de portfólio.
Nenhum nome, endereço, telefone, Instagram, depoimento ou estabelecimento é real.

## O que o site faz

- **Hero centralizada**: o burger se abre conforme a rolagem da página (vídeo controlado pelo scroll).
- **Cardápio em cards** com categorias (entradas, burgers, clássicos, sobremesas, milkshakes, cocktails).
- **Carrinho** e **pedido via WhatsApp**: o pedido é montado e enviado como mensagem para o número configurado.
- Responsivo (celular e desktop) e com atenção à acessibilidade (navegação por teclado, `aria-*`, `prefers-reduced-motion`).

## Dados fictícios

| Item | Valor de exemplo |
| --- | --- |
| WhatsApp | `+55 11 90000-0000` (constante `WHATSAPP_NUMBER` em `main.js`) |
| Instagram | `@smokeandpatty.demo` (o link aponta para a home do Instagram) |
| Endereço | Rua Exemplo, 123 — Bairro Modelo, Cidade Fictícia/XX |

Para usar um número real, altere somente `WHATSAPP_NUMBER` em `main.js` (e os links `wa.me` no `index.html`, usados como fallback).

## Rodando localmente

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # gera a pasta dist/
```

Deploy automático no Vercel a partir da branch `main`.

## Versão anterior (backup)

A versão original do site, antes do redesign e da troca de identidade, está guardada na tag
`backup-the-bear-burger`. Para voltar a ela:

```bash
git checkout backup-the-bear-burger     # só para olhar (modo "detached HEAD")
# ou, para desfazer o redesign na main de forma segura:
git revert <hash-do-commit-do-redesign>
```
