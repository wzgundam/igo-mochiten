/**
 * 東書 囲碁の会 持ち点表 - データ保存用 Google Apps Script
 *
 * Google スプレッドシートの「拡張機能 > Apps Script」に貼り付けて、
 * 「デプロイ > 新しいデプロイ > ウェブアプリ」
 *   実行ユーザー: 自分 / アクセスできるユーザー: 全員
 * でデプロイし、表示された URL を config.js の API_URL に設定します。
 *
 * 合言葉: 「プロジェクトの設定 > スクリプト プロパティ」に
 *   PASSCODE = (好きな文字列)
 * を追加すると、合言葉を知っている人だけが入力できます。
 *
 * シート
 *   games  : id | date | w(勝った人の番号) | l(負けた人の番号) | draw(持碁ならTRUE) | by(入力者) | ts
 *   adjust : date | no | delta | note   ← 点数の手動調整（必要なときだけ手で入力）
 */

const GAMES = 'games';
const ADJUST = 'adjust';
const TZ = 'Asia/Tokyo';

function doGet() {
  return json_({ ok: true, records: readAll_() });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad request' });
  }
  const pass = PropertiesService.getScriptProperties().getProperty('PASSCODE');
  if (pass && String(body.key || '') !== pass) return json_({ ok: false, error: 'passcode' });

  if (body.action === 'check') return json_({ ok: true });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_(GAMES, ['id', 'date', 'w', 'l', 'draw', 'by', 'ts']);
    if (body.action === 'add') {
      const now = new Date();
      const rows = (body.games || []).map(function (g) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(g.date)) throw new Error('date');
        const w = Number(g.w), l = Number(g.l);
        if (!(w > 0 && l > 0 && w !== l)) throw new Error('player');
        return [Utilities.getUuid(), g.date, w, l, g.draw === true, Number(g.by) || '', now];
      });
      if (rows.length) {
        const r0 = sh.getLastRow() + 1;
        sh.getRange(r0, 2, rows.length, 1).setNumberFormat('@'); // 日付を文字列のまま保存
        sh.getRange(r0, 1, rows.length, rows[0].length).setValues(rows);
      }
    } else if (body.action === 'delete') {
      const ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues();
      for (let i = ids.length - 1; i >= 1; i--) {
        if (String(ids[i][0]) === String(body.id)) sh.deleteRow(i + 1);
      }
    } else {
      return json_({ ok: false, error: 'unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true, records: readAll_() });
}

function readAll_() {
  const out = [];
  const g = sheet_(GAMES, ['id', 'date', 'w', 'l', 'draw', 'by', 'ts']).getDataRange().getValues();
  for (let i = 1; i < g.length; i++) {
    const r = g[i];
    if (!r[0]) continue;
    out.push({ type: 'game', id: String(r[0]), date: iso_(r[1]), w: Number(r[2]), l: Number(r[3]), draw: r[4] === true || String(r[4]).toUpperCase() === 'TRUE', by: Number(r[5]) || null });
  }
  const a = sheet_(ADJUST, ['date', 'no', 'delta', 'note']).getDataRange().getValues();
  for (let i = 1; i < a.length; i++) {
    const r = a[i];
    if (!r[0] || !r[1]) continue;
    out.push({ type: 'adj', id: 'adj' + i, date: iso_(r[0]), no: Number(r[1]), delta: Number(r[2]) || 0, note: String(r[3] || '') });
  }
  return out;
}

function iso_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  const m = String(v).trim().match(/^(\d{2,4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if (!m) return String(v);
  const y = m[1].length === 2 ? '20' + m[1] : m[1];
  return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
}

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
