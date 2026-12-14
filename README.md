# final_commit.exe — convite de formatura (v2)

Nova versão do convite de [formatura-2027](https://github.com/w-pereira/formatura-2027), criada para comparar com a original.

![Prévia](img/og.png)

## O que mudou em relação à v1

**Correções**
- **Funciona em celulares antigos:** a unidade `cqw` (só a partir do iOS 16) foi trocada por uma unidade própria (`--u`). `AbortSignal.timeout`, `crypto.randomUUID`, `<dialog>` e `:has()` ganharam alternativas compatíveis.
- **A confirmação não cobre mais o convite:** agora há um botão fixo **Confirmar presença** que pisca quando a animação termina, em vez de uma janela abrindo sozinha.
- **Prévia no WhatsApp:** tags Open Graph com imagem (`img/og.png`), favicon e ícone para a tela inicial do iPhone.
- **Tamanho dos textos:** nada fica abaixo de ~11px no celular.
- **Ocupa a tela toda:** o palco se ajusta à altura e à largura, sem sobrar faixa preta.
- O botão "Ver convite completo" some depois que o convite já está completo.

**Evento**
- Data por extenso (`sáb · 06 fev 2027`).
- Botão **↗ mapa** (Google Maps) e **+ agenda** (Google Agenda ou arquivo .ics para iPhone e Outlook).
- Contagem regressiva no terminal: `# faltam N dias para o deploy`.

**Confirmação de presença**
- Opção "Vou" ou "Não poderei ir", número de acompanhantes e recado opcional.
- O aparelho lembra que a pessoa já respondeu, com opção de alterar a resposta.
- **Link personalizado:** `.../?para=Maria%20Souza` abre com "Olá, Maria!" e já preenche o nome.

**No tema**
- `trajetoria.md` clicável, mostrando um `git log` da graduação.
- `CONTRIBUTORS.md` com agradecimentos.
- Confete de `0`s e `1`s quando o merge conclui.
- Mensagem escondida no console para quem abrir o DevTools.

**Visual**
- Fonte JetBrains Mono, a mesma no Android, no iPhone e no PC (antes era Consolas, que não existe no celular).
- Fundo com grade de pontos e brilho azul, linhas de monitor CRT sutis, janela ativa destacada.
- Explorador de arquivos refeito em HTML, com arquivos clicáveis.
- Respeita "reduzir movimento" do sistema.

## Estrutura

```
index.html          página
css/style.css       visual
js/config.js        ← TEXTOS, DATA, LOCAL, TRAJETÓRIA (edite aqui)
js/app.js           animação, confirmação, agenda
js/xp.js, css/xp.css surpresa do Windows XP para quem confirma "Vou"
audio/xp-startup.mp3 som de inicialização (tirado do vídeo de referência)
img/                prévia do WhatsApp, ícones e papel de parede da surpresa
video/              coloque aqui o vídeo da mensagem
apps-script/Code.gs backend da confirmação (Google Apps Script)
```

## Surpresa para quem vai

Quem confirma "Vou, com certeza!" vê, 2 segundos depois, em tela cheia:
tela "CRITICAL ERROR" com glitch → inicialização do Windows XP (com o som) → tela "bem-vindo" → área de trabalho → Windows Media Player com o vídeo.
Depois disso, o botão "▶ Assistir mensagem" fica junto de "Presença confirmada" para rever. Quem responde "Não poderei ir" não vê.

**Para colocar o vídeo:** salve o arquivo em `video/` (ex.: `video/mensagem.mp4`, de preferência até ~20 MB)
e preencha `video.src` em `js/config.js`. Enquanto estiver vazio, o player mostra "vídeo em breve".

**Para testar sem gravar na planilha:** rode o site no computador e abra com `?teste` no endereço
(ex.: `http://localhost:8765/?teste`). Nesse modo o envio é simulado e cada recarregamento começa sem resposta salva.
Só funciona em `localhost`; no site publicado o `?teste` não faz nada.

## Ao editar

Depois de mudar `css/style.css`, `css/xp.css`, `js/config.js`, `js/xp.js` ou `js/app.js`, aumente o número `?v=` desses arquivos no `index.html` (ex.: `?v=3` → `?v=4`).
Assim quem já abriu o convite recebe a versão nova, em vez da guardada no cache do navegador.

## Antes de divulgar

1. ~~Atualizar o Apps Script~~ — feito em 10/12/2026 (versão 3 da implantação, mesma URL).
   Planilha: `Data e hora | Nome completo | Presença | Acompanhantes | Recado | Identificador`, com a linha verde para quem vai.
   O `apps-script/Code.gs` deste repositório é a mesma versão, sem o ID da planilha.
2. Em `js/config.js`, preencha `evento.endereco` e `evento.mapa` com o endereço do Cenna e, quando souber, `evento.horario`.
3. Troque os itens de exemplo de `trajetoria` pela sua história.
4. Ative o GitHub Pages (Settings → Pages → branch `main`, pasta `/root`).
   O convite fica em `https://w-pereira.github.io/formatura-2027-v2/`.
   Se publicar em outro endereço, ajuste `og:url` e `og:image` no `index.html`.

> Esta versão usa o mesmo endpoint de confirmação da v1. Testes enviados por aqui entram na mesma planilha.
