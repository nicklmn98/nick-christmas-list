/**
 * @OnlyCurrentDoc
 * Limits this script to the one spreadsheet it is attached to,
 * instead of access to all of the owner's Google Sheets.
 */

// Shared "Bought" marks for Nick's Christmas List.
// Lives in the "Christmas list – bought" Google Sheet as project
// "Christmas list bought marks". If you change it, use Deploy > Manage
// deployments > edit > New version, so the /exec URL in index.html stays the same.
//
// GET  <url>              -> {"bought":["Item name", ...]}
// GET  <url>?id=NAME&v=1  -> marks NAME bought, returns the list
// GET  <url>?id=NAME&v=0  -> clears NAME, returns the list

// Item names must start with a letter or digit and use only ordinary
// characters, so nothing written to the sheet can act as a formula.
const NAME_OK = /^[\p{L}\p{N}][\p{L}\p{N} .,:'"&()\/+\-–]*$/u;
const MAX_NAME = 120;
const MAX_ROWS = 200;

function doGet(e) {
  const p = (e && e.parameter) || {};
  const sh = getSheet_();
  if (p.id !== undefined) {
    const id = String(p.id);
    if (id.length > MAX_NAME || !NAME_OK.test(id)) return json_({ error: "bad id" });
    const on = p.v === "1";
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ids = readIds_(sh);
      const row = ids.indexOf(id);
      if (on && row < 0) {
        if (ids.length >= MAX_ROWS) return json_({ error: "full" });
        sh.appendRow([id, new Date()]);
      }
      if (!on && row >= 0) sh.deleteRow(row + 2);
    } finally {
      lock.releaseLock();
    }
  }
  return json_({ bought: readIds_(sh) });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Bought");
  if (!sh) {
    sh = ss.insertSheet("Bought");
    sh.appendRow(["Item", "Marked at"]);
  }
  return sh;
}

function readIds_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0])) : [];
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
