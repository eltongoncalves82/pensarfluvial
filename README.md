# Pensar Fluvial

O site de pensarfluvial.pt.

## Onde mexer

| O que quer mudar | Ficheiro |
|---|---|
| Fundadores, quem se juntou, roteiro, publicações | `conteudos.js` |
| Manifesto, princípios, perguntas frequentes e restantes textos | `index.html` |
| Política de privacidade | `privacidade.html` |
| Fotografias | pasta `fotos` |
| Imagem que aparece ao partilhar o link | `og.png` |
| Cores, letras, espaços e disposição (design) | `estilos.css` |
| Funcionamento (formulários, filtros, menus) | `site.js` |
| Animação da água no topo | `agua.js` |
| Letra do site | pasta `tipos` |

O José trata sobretudo dos textos e o Elton do design. Assim raramente mexem no mesmo ficheiro. O ponto de contacto é o `index.html`, que tem textos e estrutura: avisem-se antes de lhe mexer.

## Trabalhar a dois

1. **Antes de começar, atualizar.** No computador, fazer *pull* da `main`.
2. **Nunca enviar direto para a `main`.** Criar um ramo, enviar e abrir um pedido de alteração (*pull request*).
3. **Ver antes de juntar.** Confirmar na pré-visualização que o site abre bem, e só depois carregar em *Merge*.
4. **Não substituir ficheiros inteiros** por cópias antigas. Mudar só o necessário.

Se alguma coisa desaparecer, nada está perdido: o GitHub guarda todas as versões.

### Mudar um texto sem instalar nada

1. No GitHub, abrir o ficheiro e carregar no lápis.
2. Mudar o texto e carregar em **Commit changes**.
3. Escolher **Create a new branch for this commit and start a pull request**.

## Proteger a main (uma vez, só o dono do repositório)

Disponível sem custos quando o repositório é público.

1. No repositório: **Settings** > **Rules** > **Rulesets** > **New ruleset** > **New branch ruleset**.
2. Dar o nome `Proteger main` e, em **Enforcement status**, escolher **Active**.
3. Deixar a **Bypass list** vazia.
4. Em **Target branches**: **Add target** > **Include default branch**.
5. Deixar ligadas **Restrict deletions** e **Block force pushes**.
6. Ligar **Require a pull request before merging** e deixar **Required approvals** em 0, para cada um poder juntar as suas alterações.
7. Carregar em **Create**.

## Regras de segurança

- O repositório é visto por qualquer pessoa. Não guardar aqui palavras-passe, chaves secretas nem contactos.
- Na lista de quem se juntou entram só o nome e o número de sócio de quem marcou a caixa de autorização no formulário. Nenhum outro dado.
- As respostas dos formulários, as histórias e as fotografias enviadas ficam no Supabase, não aqui.
- Na tabela `respostas`, o formulário «Dar opinião» guarda a resposta à pergunta do tema em `resposta` e a opinião livre («A sua opinião sobre o clube») em `mudar`. A coluna `permanecer` deixou de ser usada a 2 de janeiro de 2027.

## Fotografias

As fotografias de ambiente (natação, remo, piscina, Porto) são da Unsplash, de utilização livre, e não mostram o clube. Na do barco de remo, a cor das pás foi alterada para verde e branco, as cores do Fluvial. As dos fundadores foram cedidas pelos próprios.
