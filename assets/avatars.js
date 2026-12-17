// 会員キャラクター（マンガ風の似顔アイコン、SVG で描画）
// 見た目を変えたいときは下の AVATARS の値を書き換えてください。
//   hair   : bald_side | full_back | part | spiky | long | crew | tuft | wavy | beret | receding
//   hairC  : 髪の色    eyes: anime | anime_f | smile | old    brow: thin | thick
//   glasses: none | round | square    beard: none | mustache | full | goatee | stubble
//   cloth  : kimono | shirt | cardigan | sweater    clothC: 服の色    bg: 背景色
(function () {
  "use strict";
  const AVATARS = {
    1:  { hair: "bald_side", hairC: "#eceae4", eyes: "old",    brow: "thick", glasses: "round",  beard: "mustache", cloth: "kimono",  clothC: "#2d3b6b", bg: "#f5c84c", old: true },
    2:  { hair: "full_back", hairC: "#f2f1ec", eyes: "smile",  brow: "thick", glasses: "none",   beard: "none",     cloth: "sweater", clothC: "#7a4a2a", bg: "#9fd3c7", old: true },
    3:  { hair: "part",      hairC: "#b9b9b4", eyes: "old",    brow: "thin",  glasses: "square", beard: "none",     cloth: "shirt",   clothC: "#5d7fa8", bg: "#f2a38c", old: true },
    4:  { hair: "spiky",     hairC: "#1b1b22", eyes: "anime",  brow: "thin",  glasses: "none",   beard: "stubble",  cloth: "shirt",   clothC: "#24304f", bg: "#e94e3c", old: false },
    5:  { hair: "bald_side", hairC: "#f4f3ef", eyes: "smile",  brow: "thick", glasses: "none",   beard: "full",     cloth: "kimono",  clothC: "#4b3a2a", bg: "#b8a1e0", old: true },
    6:  { hair: "long",      hairC: "#4a2a1e", eyes: "anime_f",brow: "thin",  glasses: "none",   beard: "none",     cloth: "cardigan",clothC: "#e07a96", bg: "#ffd4e0", old: false, female: true },
    7:  { hair: "crew",      hairC: "#a9a9a4", eyes: "old",    brow: "thick", glasses: "round",  beard: "mustache", cloth: "sweater", clothC: "#3f6b4a", bg: "#c6e07a", old: true },
    8:  { hair: "receding",  hairC: "#efeeea", eyes: "old",    brow: "thick", glasses: "square", beard: "none",     cloth: "shirt",   clothC: "#8a5d9e", bg: "#7ec4f0", old: true },
    9:  { hair: "tuft",      hairC: "#dcdad3", eyes: "smile",  brow: "thick", glasses: "none",   beard: "goatee",   cloth: "kimono",  clothC: "#6b2f2f", bg: "#ffb35c", old: true },
    10: { hair: "wavy",      hairC: "#cfcfcb", eyes: "old",    brow: "thin",  glasses: "round",  beard: "none",     cloth: "sweater", clothC: "#2f5d6b", bg: "#f7e08a", old: true },
    11: { hair: "part",      hairC: "#f3f2ee", eyes: "smile",  brow: "thick", glasses: "none",   beard: "mustache", cloth: "shirt",   clothC: "#b04a3a", bg: "#a8d8a0", old: true },
    12: { hair: "bald_side", hairC: "#c9c7c0", eyes: "old",    brow: "thick", glasses: "square", beard: "none",     cloth: "sweater", clothC: "#38404f", bg: "#f0b0c8", old: true },
    13: { hair: "beret",     hairC: "#bdbdb8", eyes: "old",    brow: "thin",  glasses: "none",   beard: "mustache", cloth: "shirt",   clothC: "#4d6b8a", bg: "#ffd36e", old: true },
    14: { hair: "full_back", hairC: "#d8d6cf", eyes: "smile",  brow: "thick", glasses: "round",  beard: "goatee",   cloth: "kimono",  clothC: "#2f4a3a", bg: "#9ec0f0", old: true },
  };
  const DEFAULT = { hair: "part", hairC: "#ddd", eyes: "old", brow: "thick", glasses: "none", beard: "none", cloth: "shirt", clothC: "#556", bg: "#ccc", old: true };

  const INK = "#1d1a18";
  const SKIN = "#fbdcc0";
  const SKIN_SH = "#f0bf98";
  const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

  function hairBack(a) {
    if (a.hair === "long")
      return `<path d="M24 46 Q20 12 50 12 Q80 12 76 46 L82 92 Q66 98 50 96 Q34 98 18 92Z" fill="${a.hairC}" ${S}/>`;
    return "";
  }

  function hairFront(a) {
    const c = a.hairC, sh = `fill="${c}" ${S}`;
    const sides = `<path d="M28 38 Q22 50 29 60 L33 56 Q31 47 33 40Z" ${sh}/><path d="M72 38 Q78 50 71 60 L67 56 Q69 47 67 40Z" ${sh}/>`;
    const shine = `<path d="M38 26 Q44 22 50 22" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8" stroke-linecap="round"/>`;
    switch (a.hair) {
      case "bald_side": return sides + shine;
      case "tuft": return sides + shine + `<path d="M47 22 Q46 14 50 12 Q50 17 53 14 Q53 19 52 22" ${sh}/>`;
      case "receding": return sides + `<path d="M33 40 Q34 28 42 26 Q46 30 50 29 Q54 30 58 26 Q66 28 67 40 Q64 32 58 33 Q50 36 42 33 Q36 32 33 40Z" ${sh}/>`;
      case "full_back": return `<path d="M27 50 Q22 18 50 15 Q78 18 73 50 Q71 34 64 29 Q50 25 36 29 Q29 34 27 50Z" ${sh}/>
        <path d="M38 22 Q44 19 50 19 M56 20 Q62 21 66 26 M34 28 Q38 23 44 22" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>`;
      case "part": return `<path d="M27 52 Q22 17 50 16 Q78 17 73 52 Q72 36 66 31 Q58 33 46 29 Q38 35 30 38 Q28 44 27 52Z" ${sh}/>
        <path d="M46 18 Q45 24 46 29" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>`;
      case "wavy": return `<path d="M26 52 Q20 16 50 15 Q80 16 74 52 Q73 40 68 33 Q64 37 60 32 Q55 36 50 31 Q45 36 40 32 Q36 37 32 34 Q28 42 26 52Z" ${sh}/>`;
      case "crew": return `<path d="M28 44 Q27 21 50 20 Q73 21 72 44 Q67 33 50 32 Q33 33 28 44Z" ${sh}/>
        <path d="M34 28 L35 31 M40 25 L41 28 M46 23 L46 27 M54 23 L54 27 M60 25 L59 28 M66 28 L65 31" stroke="${INK}" stroke-width="1" opacity=".45"/>`;
      case "spiky": return `<path d="M25 52 L22 34 L30 36 L29 21 L38 27 L41 12 L50 23 L59 11 L62 26 L72 18 L70 34 L79 32 L75 52 Q73 37 63 33 Q55 38 50 33 Q44 38 37 33 Q29 38 25 52Z" ${sh}/>
        <path d="M44 20 L48 26 M60 18 L58 25" stroke="#5a6a9a" stroke-width="1.5" opacity=".7"/>`;
      case "long": return `<path d="M26 50 Q24 16 50 16 Q76 16 74 50 Q70 36 62 31 L58 40 L54 30 L45 39 L42 30 Q32 36 26 50Z" ${sh}/>
        <path d="M40 22 Q50 18 62 22" stroke="#8a5a40" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
      case "beret": return sides + `<path d="M24 36 Q26 14 52 14 Q78 16 76 34 Q60 28 24 36Z" fill="#3a3f5c" ${S}/><circle cx="52" cy="13" r="2.5" fill="#3a3f5c" ${S}/>`;
    }
    return "";
  }

  function eyes(a) {
    const L = 40, R = 60, Y = 52;
    const one = (x, flip) => {
      const f = flip ? -1 : 1;
      switch (a.eyes) {
        case "anime":
          return `<path d="M${x - 6} ${Y - 3} Q${x} ${Y - 8} ${x + 6} ${Y - 3}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
            <ellipse cx="${x}" cy="${Y + 1}" rx="4.6" ry="5.4" fill="#fff" ${S} stroke-width="1"/>
            <ellipse cx="${x}" cy="${Y + 1.5}" rx="3.2" ry="4.4" fill="#3a2a22"/>
            <ellipse cx="${x}" cy="${Y + 2.5}" rx="1.6" ry="2.2" fill="#000"/>
            <circle cx="${x - 1.3}" cy="${Y - 0.6}" r="1.4" fill="#fff"/>`;
        case "anime_f":
          return `<path d="M${x - 7} ${Y - 2} Q${x} ${Y - 9} ${x + 7} ${Y - 3} L${x + 7 * f + (flip ? 0 : 0)} ${Y - 3}" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            <path d="M${x + 6.5 * f} ${Y - 3} l${2.5 * f} -2.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="${x}" cy="${Y + 1.5}" rx="4.6" ry="6" fill="#fff"/>
            <ellipse cx="${x}" cy="${Y + 2}" rx="3.8" ry="5.2" fill="#7a3b2a"/>
            <ellipse cx="${x}" cy="${Y + 3.2}" rx="2" ry="2.8" fill="#2a120c"/>
            <circle cx="${x - 1.5}" cy="${Y - 0.6}" r="1.7" fill="#fff"/><circle cx="${x + 1.6}" cy="${Y + 5}" r=".8" fill="#fff"/>`;
        case "smile":
          return `<path d="M${x - 5} ${Y + 1} Q${x} ${Y - 5} ${x + 5} ${Y + 1}" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            <path d="M${x + 6.5 * f} ${Y + 1} l${2 * f} 1.5 M${x + 6 * f} ${Y + 3.5} l${2 * f} 0.5" stroke="${INK}" stroke-width="1" opacity=".6"/>`;
        default: // old
          return `<path d="M${x - 5} ${Y - 1} Q${x} ${Y - 5} ${x + 5} ${Y - 1}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <ellipse cx="${x}" cy="${Y + 0.8}" rx="2.4" ry="2.8" fill="${INK}"/><circle cx="${x - 0.8}" cy="${Y}" r=".9" fill="#fff"/>
            <path d="M${x + 6.5 * f} ${Y - 1} l${2.2 * f} -1 M${x + 6.5 * f} ${Y + 1} l${2.4 * f} 0.4 M${x + 6 * f} ${Y + 3} l${2 * f} 1" stroke="${INK}" stroke-width="0.9" opacity=".55"/>`;
      }
    };
    return one(L, true) + one(R, false);
  }

  function brows(a) {
    const c = a.old ? a.hairC : a.hairC;
    if (a.brow === "thick") {
      const p = `M33 43 Q39 39 46 42 M54 42 Q61 39 67 43`;
      return `<path d="${p}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/>
              <path d="${p}" stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    }
    const p = a.female ? `M34 43 Q39 40 45 42 M55 42 Q61 40 66 43` : `M33 43 L46 41 M54 41 L67 43`;
    return `<path d="${p}" stroke="${a.female ? "#4a2a1e" : INK}" stroke-width="${a.female ? 1.8 : 2.8}" fill="none" stroke-linecap="round"/>`;
  }

  function glasses(a) {
    const st = `stroke="#2a2a2a" stroke-width="1.8" fill="rgba(200,230,255,.18)"`;
    if (a.glasses === "round")
      return `<circle cx="40" cy="52" r="7.5" ${st}/><circle cx="60" cy="52" r="7.5" ${st}/><path d="M47.5 51 Q50 49 52.5 51 M32.5 51 L28 49 M67.5 51 L72 49" stroke="#2a2a2a" stroke-width="1.6" fill="none"/>
        <path d="M36 48 l3 -1.5 M56 48 l3 -1.5" stroke="#fff" stroke-width="1.2" opacity=".9"/>`;
    if (a.glasses === "square")
      return `<rect x="32" y="46.5" width="15" height="11" rx="2.5" ${st}/><rect x="53" y="46.5" width="15" height="11" rx="2.5" ${st}/><path d="M47 51 L53 51 M32 50 L28 48.5 M68 50 L72 48.5" stroke="#2a2a2a" stroke-width="1.6"/>
        <path d="M35 49 l3 -1.5 M56 49 l3 -1.5" stroke="#fff" stroke-width="1.2" opacity=".9"/>`;
    return "";
  }

  function mouth(a) {
    if (a.female)
      return `<path d="M45 69 Q50 73.5 55 69" stroke="#b0453f" stroke-width="2" fill="#f28a8a"/>`;
    if (!a.old) // 40代男性: 自信のある笑み
      return `<path d="M44 69 Q51 74 57 67" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (a.eyes === "smile")
      return `<path d="M43 68 Q50 76 57 68 Q50 71 43 68Z" fill="#c45a50" ${S} stroke-width="1.6"/>`;
    return `<path d="M44 69.5 Q50 73 56 69.5" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }

  function beard(a) {
    const c = a.old ? a.hairC : "#2a2a30";
    switch (a.beard) {
      case "mustache": return `<path d="M41 66 Q46 62 50 65 Q54 62 59 66 Q55 69 50 67 Q45 69 41 66Z" fill="${c}" ${S} stroke-width="1.5"/>`;
      case "full": return `<path d="M31 58 Q32 86 50 90 Q68 86 69 58 Q66 70 58 72 Q50 76 42 72 Q34 70 31 58Z" fill="${c}" ${S} stroke-width="1.6"/>
        <path d="M41 66 Q46 62 50 65 Q54 62 59 66 Q55 69 50 67 Q45 69 41 66Z" fill="${c}" ${S} stroke-width="1.5"/>`;
      case "goatee": return `<path d="M45 75 Q50 88 55 75 Q50 78 45 75Z" fill="${c}" ${S} stroke-width="1.5"/>`;
      case "stubble": return `<g fill="#555" opacity=".35"><circle cx="40" cy="72" r=".7"/><circle cx="44" cy="75" r=".7"/><circle cx="48" cy="77" r=".7"/><circle cx="52" cy="77" r=".7"/><circle cx="56" cy="75" r=".7"/><circle cx="60" cy="72" r=".7"/><circle cx="46" cy="79" r=".7"/><circle cx="54" cy="79" r=".7"/></g>`;
    }
    return "";
  }

  function clothes(a) {
    const c = a.clothC;
    const base = `<path d="M14 104 Q16 84 37 79 L50 88 L63 79 Q84 84 86 104Z" fill="${c}" ${S}/>`;
    switch (a.cloth) {
      case "kimono": return base + `<path d="M37 79 L50 98 L63 79" stroke="${INK}" stroke-width="2" fill="none"/>
        <path d="M40 80 L50 94 L60 80" stroke="#f3efe6" stroke-width="3" fill="none"/>`;
      case "shirt": return base + `<path d="M40 80 L50 88 L44 93Z M60 80 L50 88 L56 93Z" fill="#fff" ${S} stroke-width="1.5"/>`;
      case "cardigan": return base + `<path d="M40 81 Q50 92 60 81 L58 100 L42 100Z" fill="#fff8f0" ${S} stroke-width="1.5"/>
        <path d="M42 82 Q50 90 58 82" stroke="#e6c36a" stroke-width="1.4" fill="none"/><circle cx="50" cy="89" r="1.8" fill="#e6c36a" ${S} stroke-width=".8"/>`;
      default: return base + `<path d="M40 80 Q50 90 60 80" stroke="${INK}" stroke-width="2" fill="none"/><path d="M41 82 Q50 91 59 82" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none"/>`;
    }
  }

  function bgRays(id, color) {
    let rays = "";
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, b = a + 0.12;
      rays += `M50 50 L${50 + 80 * Math.cos(a)} ${50 + 80 * Math.sin(a)} L${50 + 80 * Math.cos(b)} ${50 + 80 * Math.sin(b)}Z `;
    }
    return `<circle cx="50" cy="50" r="50" fill="${color}"/><path d="${rays}" fill="#fff" opacity=".28"/>`;
  }

  function avatarSVG(no, size) {
    const a = Object.assign({}, DEFAULT, AVATARS[no] || {});
    const id = "av" + no + "_" + Math.random().toString(36).slice(2, 7);
    const face = `M28 46 Q28 78 50 82 Q72 78 72 46 Q72 21 50 21 Q28 21 28 46Z`;
    const wrinkles = a.old
      ? `<path d="M40 31 Q50 28 60 31 M42 35 Q50 33 58 35" stroke="${INK}" stroke-width=".9" fill="none" opacity="${a.hair === "full_back" || a.hair === "part" || a.hair === "wavy" || a.hair === "crew" ? 0 : .45}"/>
         <path d="M39 62 Q37 66 40 70 M61 62 Q63 66 60 70" stroke="${INK}" stroke-width=".9" fill="none" opacity=".4"/>`
      : "";
    return `<svg class="avatar" viewBox="0 0 100 100" width="${size || 56}" height="${size || 56}" role="img" aria-hidden="true">
      <defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
      <g clip-path="url(#${id})">
        ${bgRays(id, a.bg)}
        ${hairBack(a)}
        <rect x="43" y="72" width="14" height="14" fill="${SKIN_SH}" ${S}/>
        ${clothes(a)}
        <circle cx="28" cy="53" r="5" fill="${SKIN}" ${S}/><circle cx="72" cy="53" r="5" fill="${SKIN}" ${S}/>
        <path d="${face}" fill="${SKIN}" ${S}/>
        <path d="M30 58 Q34 76 50 80 Q40 74 36 60Z" fill="${SKIN_SH}" opacity=".6"/>
        ${wrinkles}
        <ellipse cx="35" cy="62" rx="4.5" ry="2.4" fill="#ff8a8a" opacity="${a.female ? .5 : .3}"/>
        <ellipse cx="65" cy="62" rx="4.5" ry="2.4" fill="#ff8a8a" opacity="${a.female ? .5 : .3}"/>
        ${eyes(a)}
        ${brows(a)}
        <path d="M50 56 Q48 61 51 62" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        ${beard(a)}
        ${mouth(a)}
        ${glasses(a)}
        ${hairFront(a)}
        ${a.female ? `<circle cx="28" cy="61" r="2" fill="#f2d36b" ${S} stroke-width="1"/><circle cx="72" cy="61" r="2" fill="#f2d36b" ${S} stroke-width="1"/>` : ""}
      </g>
      <circle cx="50" cy="50" r="48" fill="none" stroke="${INK}" stroke-width="3.5"/>
    </svg>`;
  }

  window.IgoAvatar = { avatarSVG };
})();
