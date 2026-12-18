// 囲碁手合割表（持ち点の差から置石とコミを決める）
//
//   点数差 0〜5   : 先（下位が黒）  黒が白に コミ 6〜1 を出す（差0は互先）
//   点数差 6〜15  : 先              白が黒に コミ 0〜9 を出す
//   点数差 16〜25 : 二子            白が黒に コミ 0〜9 を出す
//   … 10点ごとに置石が1つ増え …
//   点数差 86〜95 : 九子            白が黒に コミ 0〜9 を出す
//   点数差 96以上 : 九子のまま。白からのコミ = 点数差 − 86
//                   （例: 108点差 → 88の行(コミ2) + 20 = コミ22 の九子局）
(function () {
  "use strict";
  const KANJI = ["", "", "二", "三", "四", "五", "六", "七", "八", "九"];

  function teai(diff) {
    const d = Math.abs(Math.round(diff));
    if (d <= 5) {
      return { diff: d, stones: 0, label: d === 0 ? "互先" : "先", komi: 6 - d, komiFrom: "black" };
    }
    if (d <= 15) {
      return { diff: d, stones: 0, label: "先", komi: d - 6, komiFrom: "white" };
    }
    const stones = Math.min(9, Math.floor((d - 16) / 10) + 2);
    const base = 16 + (stones - 2) * 10;
    return { diff: d, stones, label: KANJI[stones] + "子", komi: d - base, komiFrom: "white" };
  }

  // 持ち点 → 段級位（表: 10級 140〜149 … 1級 230〜239, 初段 240〜249 … 十段 330〜339）
  const DAN = ["初", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  function rank(pts) {
    if (pts == null || isNaN(pts)) return "";
    const p = Math.floor(pts);
    if (p >= 240) {
      const n = Math.floor((p - 240) / 10);
      return n < DAN.length ? DAN[n] + "段" : "十段以上";
    }
    if (p >= 140) return 24 - Math.floor(p / 10) + "級";
    return "10級未満";
  }

  /** 二人の持ち点から対局条件を作る。a, b = {name, pts} */
  function match(a, b) {
    const t = teai(a.pts - b.pts);
    // 持ち点の低い人が黒（同点は互先なのでニギリ）
    let black = a, white = b;
    if (b.pts < a.pts) { black = b; white = a; }
    const even = t.diff === 0;
    let komiText;
    if (t.komi === 0) komiText = "コミなし";
    else if (t.komiFrom === "black") komiText = `黒が白にコミ ${t.komi}目`;
    else komiText = `白が黒にコミ ${t.komi}目`;
    return { ...t, black, white, even, komiText };
  }

  window.IgoTeai = { teai, rank, match };
})();
