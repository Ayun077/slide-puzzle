# -*- coding: utf-8 -*-
"""機制提前（2026-12-08 開發者）：新機制正式登場的前一章尾端，先放一顆不會出事的讓玩家看過。
  python tools/preview_levels.py
- 第 39 關：一顆炸彈，引信 = 整關方塊數（怎麼玩都不會爆），第 41 關才正式教
- 第 59 關：一組綁定方塊，第 61 關才正式教
簡單、困難兩種難度都改。關卡檔會多一個 "preview" 欄位；已經有的不會重複改。
改完要跑 tools/chain_check.gd -- --write 和測試。重新生成關卡（build_levels）之後要再跑一次。
"""
import io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NORMAL, TIED, BOMB = 0, 6, 7
PLAN = {39: "bomb", 59: "tie"}


def add_bomb(d):
    sol = d["solution"]
    blocks = d["blocks"]
    # 挑解裡大約第 30% 滑出的普通方塊：會在盤面上待一陣子讓人看到，但很早就走
    order = sorted(range(len(sol)), key=lambda t: abs(t - int(len(sol) * 0.3)))
    for t in order:
        b = blocks[sol[t]]
        if b[4] == NORMAL:
            b[4] = BOMB
            b[5] = len(blocks)
            return True
    return False


def add_tie(d):
    sol = d["solution"]
    blocks = d["blocks"]
    order = sorted(range(len(sol) - 1), key=lambda t: abs(t - len(sol) // 2))
    for t in order:
        a, b = blocks[sol[t]], blocks[sol[t + 1]]
        if a[4] == NORMAL and b[4] == NORMAL and abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1:
            a[4] = b[4] = TIED
            a[5] = b[5] = 1
            del sol[t + 1]  # 點第一塊就兩塊一起走
            return True
    return False


def main():
    for proto in ["a", "h"]:
        for n, what in PLAN.items():
            path = os.path.join(ROOT, "levels", proto, "level_%03d.json" % n)
            d = json.load(io.open(path, encoding="utf-8"))
            if d.get("preview"):
                print(proto, n, "已經有預告，跳過")
                continue
            for b in d["blocks"]:
                while len(b) < 6:
                    b.append(0)
            ok = add_bomb(d) if what == "bomb" else add_tie(d)
            if not ok:
                print(proto, n, "找不到可以放的位置")
                sys.exit(1)
            d["preview"] = what
            d.pop("chain", None)  # 解變了，連消標記重新驗證
            with io.open(path, "w", encoding="utf-8", newline="\n") as f:
                json.dump(d, f, ensure_ascii=False, indent="\t")
            print(proto, n, "加了", what)


main()
