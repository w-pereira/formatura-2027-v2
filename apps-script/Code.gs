/**
 * Backend da confirmação de presença (Google Apps Script).
 *
 * Colunas da planilha (primeira aba):
 *   A Data e hora | B Nome completo | C Presença | D Acompanhantes | E Recado | F Identificador
 *
 * Funciona com as duas versões do convite:
 *   - v1 envia só name e id → a linha entra como "Vai".
 *   - v2 envia também presenca (sim|nao), acompanhantes e recado.
 * Se o identificador já existe, a linha é atualizada (a pessoa alterou a resposta).
 *
 * Como atualizar:
 * 1. Abra o projeto do Apps Script, substitua o código por este e coloque o ID da planilha abaixo.
 * 2. Rode configurarCores() uma vez (deixa verde a linha de quem vai).
 * 3. Implantar → Gerenciar implantações → lápis na implantação atual →
 *    Versão: "Nova versão" → Implantar. Assim a URL continua a mesma.
 */
const SPREADSHEET_ID = 'COLE_AQUI_O_ID_DA_PLANILHA';
const HEADER = ['Data e hora', 'Nome completo', 'Presença', 'Acompanhantes', 'Recado', 'Identificador'];

function doPost(event) {
  const p = (event && event.parameter) || {};
  const name = String(p.name || '').trim().replace(/\s+/g, ' ');
  const id = String(p.id || '');
  const valid = /^[\p{L}\p{M}’'.-]+(?: [\p{L}\p{M}’'.-]+)+$/u.test(name) &&
    name.split(' ').every(part => /\p{L}/u.test(part)) && /^\p{L}/u.test(name);
  if (!valid || name.length > 150 || !/^[a-f0-9-]{36}$/i.test(id)) return reply(false);

  const vai = p.presenca !== 'nao';
  const presenca = vai ? 'Vai' : 'Não vai';
  // a v1 não pergunta acompanhantes: fica em branco
  const acompanhantes = !vai ? 0 : (p.acompanhantes === undefined ? '' : Math.max(0, Math.min(10, parseInt(p.acompanhantes, 10) || 0)));
  const recado = String(p.recado || '').trim().slice(0, 300);

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
    if (!sheet.getLastRow()) sheet.appendRow(HEADER);
    // Mesmo identificador = a mesma pessoa (reenvio ou alteração da resposta):
    // atualiza a linha existente em vez de criar outra.
    const values = [new Date(), name, presenca, acompanhantes, safe(recado)];
    const found = sheet.getRange('F:F').createTextFinder(id).matchEntireCell(true).findNext();
    if (found) sheet.getRange(found.getRow(), 1, 1, values.length).setValues([values]);
    else sheet.appendRow(values.concat(id));
    SpreadsheetApp.flush();
    return reply(true);
  } finally { lock.releaseLock(); }
}

// Rode uma vez pelo editor: pinta de verde a linha inteira de quem marcou "Vai".
function configurarCores() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
  const rules = sheet.getConditionalFormatRules().filter(function (r) {
    const c = r.getBooleanCondition();
    return !(c && String(c.getCriteriaValues()[0]).indexOf('$C2="Vai"') !== -1);
  });
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$C2="Vai"')
    .setBackground('#c8ecd4')
    .setRanges([sheet.getRange('A2:F')])
    .build());
  sheet.setConditionalFormatRules(rules);
}

// Impede que um texto começando com = + - @ vire fórmula na planilha.
function safe(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
