// 共通ロジック: データ読み込み・持ち点計算・表示ヘルパー
(function () {
  "use strict";
  const CFG = window.APP_CONFIG || {};
  const LS_GAMES = "igo_demo_games";
  const LS_KEY = "igo_passcode";
  const LS_ME = "igo_me";

  // ---------- 丸数字 ----------
  function whiteCircle(n) {
    return n >= 1 && n <= 20 ? String.fromCharCode(0x2460 + n - 1) : `(${n})`;
  }
  function blackCircle(n) {
    if (n >= 1 && n <= 10) return String.fromCharCode(0x2776 + n - 1);
    if (n >= 11 && n <= 20) return String.fromCharCode(0x24eb + n - 11);
    return `[${n}]`;
  }
  function resultMark(r) {
    if (r.r === "W") return whiteCircle(r.o);
    if (r.r === "L") return blackCircle(r.o);
    return "△" + r.o;
  }

  // ---------- 日付 ----------
  // 日本時間の今日（端末の時刻設定に関係なく）
  function todayISO() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      const d = new Date();
      const p = (x) => String(x).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    }
  }
  function pendingNote(s) {
    if (!s.pending || !s.pending.length) return "";
    const d = s.pendingDelta;
    return `<span class="pending-note">本日の対局 ${d > 0 ? "▲" + d : d < 0 ? "▼" + -d : "±0"}（対局終了後に反映 → ${s.after}）</span>`;
  }
  function fmtDate(iso, withYear = true) {
    const [y, m, d] = iso.split("-");
    return withYear ? `${y.slice(2)}.${+m}.${+d}` : `${+m}/${+d}`;
  }

  // ---------- 通信 ----------
  const hasApi = () => !!CFG.API_URL;

  async function fetchRemote() {
    if (!hasApi()) {
      return { records: JSON.parse(localStorage.getItem(LS_GAMES) || "[]"), demo: true };
    }
    const res = await fetch(CFG.API_URL + "?t=" + Date.now());
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || "読み込みエラー");
    return { records: j.records || [], demo: false };
  }

  async function post(body) {
    if (!hasApi()) {
      // デモモード: ローカル保存
      let list = JSON.parse(localStorage.getItem(LS_GAMES) || "[]");
      if (body.action === "add") {
        for (const g of body.games) list.push({ ...g, type: "game", id: "L" + Date.now() + Math.random().toString(36).slice(2, 6), ts: new Date().toISOString() });
      } else if (body.action === "delete") {
        list = list.filter((g) => g.id !== body.id);
      }
      localStorage.setItem(LS_GAMES, JSON.stringify(list));
      return { ok: true, records: list };
    }
    // text/plain にすると CORS のプリフライトが発生しない
    const res = await fetch(CFG.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...body, key: getKey() }),
    });
    const j = await res.json();
    if (!j.ok) {
      const err = new Error(j.error === "passcode" ? "合言葉が違います" : j.error || "送信エラー");
      err.code = j.error;
      throw err;
    }
    return j;
  }

  function getKey() { return localStorage.getItem(LS_KEY) || ""; }
  function setKey(k) { localStorage.setItem(LS_KEY, k); }
  function getMe() { return +localStorage.getItem(LS_ME) || 0; }
  function setMe(no) { localStorage.setItem(LS_ME, String(no)); }

  // URL の ?k=合言葉 を保存して URL から消す
  function captureKeyFromUrl() {
    const u = new URL(location.href);
    const k = u.searchParams.get("k");
    if (k) {
      setKey(k);
      u.searchParams.delete("k");
      history.replaceState(null, "", u.pathname + (u.search || "") + u.hash);
    }
  }

  // ---------- モデル ----------
  async function loadBase() {
    const res = await fetch("data/data.json?t=" + Date.now());
    return res.json();
  }

  /**
   * base: data.json, records: [{type:'game', id, date, w, l, draw}, {type:'adj', id, date, no, delta, note}]
   */
  function buildModel(base, records) {
    const members = base.members.slice().sort((a, b) => a.no - b.no);
    const byNo = new Map(members.map((m) => [m.no, m]));
    const imported = new Set(base.dates);
    const firstDate = base.dates[0];
    const today = todayISO();
    const lastImported = base.dates[base.dates.length - 1];

    // 日付ごとに追加記録をまとめる
    const extra = new Map(); // date -> Map(no -> {res:[], adj:0, games:[]})
    const touch = (date, no) => {
      if (!extra.has(date)) extra.set(date, new Map());
      const m = extra.get(date);
      if (!m.has(no)) m.set(no, { res: [], adj: 0, games: [] });
      return m.get(no);
    };
    for (const r of records) {
      if (!r || !r.date) continue;
      if (r.type === "adj") {
        const e = touch(r.date, +r.no);
        e.adj += +r.delta || 0;
        continue;
      }
      const w = +r.w, l = +r.l, draw = r.draw === true || r.draw === "TRUE" || r.draw === "true";
      touch(r.date, w).res.push({ o: l, r: draw ? "D" : "W", id: r.id });
      touch(r.date, l).res.push({ o: w, r: draw ? "D" : "L", id: r.id });
      touch(r.date, w).games.push(r);
      touch(r.date, l).games.push(r);
    }

    const dates = Array.from(new Set([...base.dates, ...extra.keys()])).sort();

    // 各人の時系列
    const series = new Map();
    for (const m of members) {
      let running = m.start;
      let active = false;
      const cells = {};
      const pending = [];
      for (const d of dates) {
        const cell = { res: [], adj: 0, pts: null, absent: true };
        if (d === firstDate) {
          cell.pts = m.start;
          cell.absent = false;
          active = m.start != null;
        } else if (imported.has(d)) {
          const h = m.hist[d];
          if (h) {
            cell.res = (h.res || []).slice();
            cell.adj = h.adj || 0;
            if (h.pts != null) {
              running = h.pts;
              cell.pts = h.pts;
              cell.absent = false;
            }
          }
          active = d === lastImported ? cell.pts != null : active;
        }
        const ex = extra.get(d) && extra.get(d).get(m.no);
        if (ex) {
          const delta = ex.res.reduce((s, x) => s + (x.r === "W" ? 1 : x.r === "L" ? -1 : 0), 0) + ex.adj;
          cell.res = cell.res.concat(ex.res);
          cell.adj += ex.adj;
          cell.extra = ex;
          active = true;
          if (!imported.has(d) && d >= today) {
            // 対局日が終わるまでは持ち点に反映しない（その日の対局はすべて当日開始時の点で行う）
            cell.provisional = true;
            cell.pending = delta;
            cell.pts = running; // 当日開始時の点
            pending.push({ date: d, delta, res: ex.res });
          } else {
            running = (running || 0) + delta;
            cell.pts = running;
            cell.absent = false;
          }
        } else if (!imported.has(d) && active) {
          cell.pts = running; // 欠席: 前回の点を引き継ぎ
        }
        cells[d] = cell;
      }
      // 通算成績
      let W = 0, L = 0, D = 0;
      for (const d of dates) for (const x of cells[d].res) x.r === "W" ? W++ : x.r === "L" ? L++ : D++;
      const pendingDelta = pending.reduce((t, p) => t + p.delta, 0);
      series.set(m.no, { member: m, cells, current: running, active, W, L, D, pending, pendingDelta, after: running + pendingDelta });
    }

    // 最新の点が変わった日
    for (const s of series.values()) {
      let prev = null, lastDelta = 0, lastDate = null;
      for (const d of dates) {
        const c = s.cells[d];
        if (c.pts != null && !c.absent) {
          if (prev != null && c.res.length) { lastDelta = c.pts - prev; lastDate = d; }
          prev = c.pts;
        }
      }
      s.lastDelta = lastDelta;
      s.lastDate = lastDate;
    }

    return { members, byNo, dates, series, records, lastImported, imported };
  }

  async function loadAll() {
    const [base, remote] = await Promise.all([
      loadBase(),
      fetchRemote().catch((e) => ({ records: [], error: e })),
    ]);
    const model = buildModel(base, remote.records);
    model.demo = !!remote.demo;
    model.remoteError = remote.error || null;
    return model;
  }

  // ---------- 表示ヘルパー ----------
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function nameOf(model, no) {
    const m = model.byNo.get(+no);
    return m ? m.name : `${no}番`;
  }
  function resultsHtml(res, model) {
    return res
      .map((x) => {
        const cls = x.r === "W" ? "mk-w" : x.r === "L" ? "mk-l" : "mk-d";
        const label = `${nameOf(model, x.o)}に${x.r === "W" ? "勝ち" : x.r === "L" ? "負け" : "持碁"}`;
        return `<span class="mk ${cls}" title="${esc(label)}">${resultMark(x)}</span>`;
      })
      .join("");
  }
  function deltaHtml(d) {
    if (!d) return `<span class="delta zero">±0</span>`;
    return `<span class="delta ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"}${Math.abs(d)}</span>`;
  }
  function banner(model, el) {
    if (!el) return;
    if (model.demo) {
      el.innerHTML = `デモモード：config.js に API_URL が未設定のため、入力はこの端末にだけ保存されます。`;
      el.hidden = false;
    } else if (model.remoteError) {
      el.innerHTML = `オンラインのデータを読み込めませんでした（${esc(model.remoteError.message)}）。Excel 取り込み分のみ表示しています。`;
      el.hidden = false;
    }
  }

  // QRコードの ?k=合言葉 はどのページで開いても保存する
  try { captureKeyFromUrl(); } catch (e) {}

  window.Igo = {
    CFG, whiteCircle, blackCircle, resultMark, todayISO, fmtDate, pendingNote,
    loadAll, post, getKey, setKey, getMe, setMe, captureKeyFromUrl, hasApi,
    esc, nameOf, resultsHtml, deltaHtml, banner,
  };
})();
