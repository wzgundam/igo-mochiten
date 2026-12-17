"""Excel 持ち点表 -> data/data.json 変換スクリプト

使い方:
    python tools/import_excel.py "このpc囲碁会持ち点表2026..11.21.xlsx" data/data.json

記号の読み方:
    白丸 (①..⑳, ➀..➉)  = その番号の人に勝ち
    黒丸 (❶..❿, ➊..➓, ⓫..⓴) = その番号の人に負け
    △N                    = N番の人と持碁(引き分け)
    結果行の単独の数値     = 点数の調整
"""
import json
import re
import sys

import openpyxl
from openpyxl.utils import get_column_letter


def circled_map():
    m = {}
    for i in range(20):
        m[chr(0x2460 + i)] = (i + 1, "W")  # ①..⑳
    for i in range(10):
        m[chr(0x2780 + i)] = (i + 1, "W")  # ➀..➉
        m[chr(0x2776 + i)] = (i + 1, "L")  # ❶..❿
        m[chr(0x278A + i)] = (i + 1, "L")  # ➊..➓
        m[chr(0x24EB + i)] = (i + 11, "L")  # ⓫..⓴
    return m


CIRCLED = circled_map()


def parse_results(text):
    """結果文字列を [{"o": 相手番号, "r": "W"|"L"|"D"}] と末尾の数値に分ける"""
    results = []
    s = str(text)
    i = 0
    rest = []
    while i < len(s):
        ch = s[i]
        if ch in CIRCLED:
            no, r = CIRCLED[ch]
            results.append({"o": no, "r": r})
            i += 1
        elif ch == "△":
            m = re.match(r"\d+", s[i + 1:])
            if m:
                results.append({"o": int(m.group()), "r": "D"})
                i += 1 + len(m.group())
            else:
                i += 1
        else:
            rest.append(ch)
            i += 1
    num = re.search(r"-?\d+", "".join(rest))
    return results, (int(num.group()) if num else None)


def to_iso(d):
    y, m, dd = str(d).split(".")
    return f"20{int(y):02d}-{int(m):02d}-{int(dd):02d}"


def main(src, dst):
    ws = openpyxl.load_workbook(src).worksheets[0]
    # 日付は2行目、C列から
    date_cols = []
    for c in range(3, ws.max_column + 1):
        v = ws.cell(2, c).value
        if v:
            date_cols.append((c, to_iso(v)))
    dates = [d for _, d in date_cols]

    # 名前は A列、番号は B列
    name_rows = []
    for r in range(4, ws.max_row + 1):
        b = ws.cell(r, 2).value
        if b and str(b).strip() and str(b).strip()[0] in CIRCLED:
            name_rows.append(r)

    members = []
    for idx, r in enumerate(name_rows):
        no = CIRCLED[str(ws.cell(r, 2).value).strip()[0]][0]
        name = re.sub(r"\s+", " ", str(ws.cell(r, 1).value).replace("\u3000", " ")).strip()
        next_name_row = name_rows[idx + 1] if idx + 1 < len(name_rows) else ws.max_row + 1
        result_rows = [rr for rr in range(r + 1, next_name_row)]
        start = ws.cell(r, 3).value
        hist = {}
        for c, d in date_cols[1:]:
            entry = {"res": [], "adj": 0}
            pts_cell = ws.cell(r, c).value
            pts = None
            if isinstance(pts_cell, (int, float)):
                pts = int(pts_cell)
            elif pts_cell is not None:
                res, num = parse_results(pts_cell)  # 熊野さんの行: 結果と点数が同じセル
                entry["res"] += res
                pts = num
            for rr in result_rows:
                v = ws.cell(rr, c).value
                if v is None:
                    continue
                if isinstance(v, (int, float)):
                    entry["adj"] += int(v)
                else:
                    res, _ = parse_results(v)
                    entry["res"] += res
            if pts is not None:
                entry["pts"] = pts
            if entry["res"] or entry["adj"] or "pts" in entry:
                if not entry["adj"]:
                    del entry["adj"]
                if not entry["res"]:
                    del entry["res"]
                hist[d] = entry
        members.append({"no": no, "name": name, "start": int(start) if start is not None else None, "hist": hist})

    # 検証: 前回点 + 勝 - 負 = 記録点 になっているか
    warnings = []
    for m in members:
        prev = m["start"]
        for d in dates[1:]:
            e = m["hist"].get(d)
            if not e:
                continue
            delta = sum(1 if x["r"] == "W" else -1 if x["r"] == "L" else 0 for x in e.get("res", []))
            if "pts" in e:
                if prev is not None and prev + delta != e["pts"]:
                    warnings.append(f"{m['name']} {d}: 前回{prev} 増減{delta:+d} → 記録{e['pts']}")
                prev = e["pts"]
            elif delta:
                prev = (prev or 0) + delta

    data = {"source": src.split("\\")[-1].split("/")[-1], "dates": dates, "members": members}
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"members={len(members)} dates={len(dates)} -> {dst}")
    for w in warnings:
        print("WARN", w)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
