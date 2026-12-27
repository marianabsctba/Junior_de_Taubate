# Júnior de Taubaté

Cole o texto de uma vaga e descubra se o júnior é de verdade ou de Taubaté.

**Powered by Mariana BS**

## O que faz

- Dá o veredito: **Júnior de verdade**, **Pleno disfarçado** ou **Júnior de Taubaté**. Também julga estágio.
- Mostra cada exagero, o motivo e onde ele está no texto.
- Sugere uma versão corrigida para o RH.
- Lista o que vale perguntar antes de aceitar, como salário e escala.
- Gera um selo em GIF para postar, sem o nome da empresa.

## Privacidade

O texto é lido no navegador. A página não tem servidor, rastreio nem chamada externa, e a política de segurança dela bloqueia envio de dados.

## Limites

- São regras fixas em português, com um pouco de inglês nos anos de experiência. Vaga escrita de um jeito incomum pode escapar.
- Os pontos são uma opinião bem-humorada, não um laudo sobre a empresa.
- A versão corrigida é automática e precisa de revisão.

## Desenvolvimento

`npm run servir` abre em `http://localhost:8341` e `npm run teste` roda os testes. Precisa do Node 22 ou mais novo. Não há dependências para instalar.

As regras ficam em `js/regras.js`, o desenho em `js/selo.js`. Fontes Inter e Mr De Haviland sob a licença OFL, na pasta `fontes`.
