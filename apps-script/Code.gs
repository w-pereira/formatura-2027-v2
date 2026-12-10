/**
 * Backend da confirmação de presença (Google Apps Script).
 *
 * Como usar:
 * 1. Abra a planilha que recebe as confirmações → Extensões → Apps Script.
 * 2. Substitua o código por este arquivo e salve.
 * 3. Implantar → Gerenciar implantações → editar a implantação atual → Nova versão.
 *    (Executar como: você · Quem pode acessar: qualquer pessoa.)
 *    Editando a implantação existente, a URL continua a mesma e o js/config.js não muda.
 *
 * Campos recebidos: name, id, presenca (sim|nao), acompanhantes, recado.
 */
const SHEET_NAME = 'Confirmacoes';
const HEADER = ['Data', 'Nome', 'Presença', 'Acompanhantes', 'Recado', 'ID'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = (e && e.parameter) || {};
    const name = String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 150);
    const id = String(p.id || '').slice(0, 64);
    if (!name || !id) return json({ ok: false, error: 'dados incompletos' });

    const presenca = p.presenca === 'nao' ? 'Não vai' : 'Vai';
    const acompanhantes = presenca === 'Vai' ? Math.max(0, Math.min(10, parseInt(p.acompanhantes, 10) || 0)) : 0;
    const recado = String(p.recado || '').trim().slice(0, 300);

    const ss = SpreadsheetApp.getActive();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADER);
      sheet.setFrozenRows(1);
    }

    // Mesmo ID = reenvio da mesma resposta (ex.: internet instável). Não duplica.
    const last = sheet.getLastRow();
    if (last > 1) {
      const ids = sheet.getRange(2, 6, last - 1, 1).getValues().map(function (r) { return r[0]; });
      if (ids.indexOf(id) !== -1) return json({ ok: true, duplicate: true });
    }

    sheet.appendRow([new Date(), safe(name), presenca, acompanhantes, safe(recado), id]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Impede que um texto começando com = + - @ vire fórmula na planilha.
function safe(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
