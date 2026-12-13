"""把外傳供詞（中英日寫在同一個文字檔）匯入 gaiden.js 與 i18n/src，並更新 index.html 的 ?v=。

用法（在 88-kekkai-seal 底下執行）：
  python tools/gaiden-import.py 草稿.txt           只檢查格式與譯文衝突，不寫檔
  python tools/gaiden-import.py 草稿.txt --write   寫入，並跑 extract / build

草稿格式：
  #妖怪id|預覽行數|中文標題|英文標題|日文標題        卷末那則在最後再加 |finale（墨丸線的最後一則改寫 |last）
  c|中文|英文|日文                                   c＝墨丸、y＝妖怪
  y|中文|英文|日文|X                                 最後加 X＝被墨丸劃掉的句子
「……」不用附新譯文，照寫「……|...|……」即可。
"""
import json
import re
import subprocess
import sys


def read(path):
    with open(path, encoding='utf8', newline='') as f:
        return f.read()


def write(path, text, crlf):
    with open(path, 'w', encoding='utf8', newline='') as f:
        f.write(text.replace('\n', '\r\n') if crlf else text)


def quote(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def parse(path):
    tales = {}
    cur = None
    for n, line in enumerate(read(path).replace('\r\n', '\n').split('\n'), 1):
        if not line.strip():
            continue
        cells = line.split('|')
        if line.startswith('#'):
            if len(cells) not in (5, 6):
                sys.exit(f'第 {n} 行標題格式不對：{line}')
            cur = tales[cells[0][1:]] = {
                'peek': int(cells[1]), 'title': cells[2:5], 'finale': len(cells) == 6, 'last': cells[-1] == 'last', 'lines': []}
        else:
            if cur is None or cells[0] not in ('c', 'y') or len(cells) not in (4, 5):
                sys.exit(f'第 {n} 行格式不對：{line}')
            cur['lines'].append(cells)
    return tales


def block(tale_id, t):
    out = [f'    {tale_id}: {{', f"      title: {quote(t['title'][0])},"]
    if t['finale']:
        out.append('      finale: true,')
    if t['last']:
        out.append('      last: true,')
    out += [f"      peek: {t['peek']},", '      lines: [']
    out.append(',\n'.join(
        f"        ['{c[0]}', {quote(c[1])}{', 1' if len(c) == 5 else ''}]" for c in t['lines']))
    return '\n'.join(out + ['      ]', '    },']) + '\n'


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    tales = parse(sys.argv[1])
    pairs = [tuple(t['title']) for t in tales.values()]
    pairs += [tuple(c[1:4]) for t in tales.values() for c in t['lines'] if c[1] != '……']

    # 譯文以中文原文為 key：同一句中文只能有一組譯文，撞到就把中文改寫一下
    dicts = {l: json.loads(read(f'i18n/src/{l}.json')) for l in ('en', 'ja')}
    seen = {}
    clash = False
    for zh, en, ja in pairs:
        if seen.setdefault(zh, (en, ja)) != (en, ja):
            print('草稿裡同一句有兩種譯文：', zh, seen[zh], (en, ja))
            clash = True
        for lang, text in (('en', en), ('ja', ja)):
            if dicts[lang].get(zh, text) != text:
                print(f'已有譯文（{lang}）：{zh}｜現有：{dicts[lang][zh]}｜草稿：{text}')
                clash = True
    for i, t in tales.items():
        print(f"{i}：{t['title'][0]}，{len(t['lines'])} 句{'（卷末）' if t['finale'] else ''}")

    raw = read('gaiden.js')
    js = raw.replace('\r\n', '\n')
    for i, t in tales.items():
        found = (re.search(rf"^    {i}: \{{\n.*?^    \}},\n", js, re.M | re.S)
                 or re.search(rf"^    {i}: '.*',?\n", js, re.M))
        if not found:
            sys.exit(f'gaiden.js 找不到 {i}')
        js = js[:found.start()] + block(i, t) + js[found.end():]

    if '--write' not in sys.argv:
        print('只檢查，沒有寫檔。' + ('有譯文衝突，改好再寫。' if clash else '可以加 --write。'))
        return
    if clash:
        sys.exit('有譯文衝突，沒有寫檔。')

    before = set(json.loads(read('i18n/strings.json')))
    write('gaiden.js', js, '\r\n' in raw)
    subprocess.run(['node', '--check', 'gaiden.js'], check=True)
    subprocess.run(['node', 'i18n/extract.js'], check=True)
    gone = before - set(json.loads(read('i18n/strings.json')))
    for n, lang in enumerate(('en', 'ja'), 1):
        path = f'i18n/src/{lang}.json'
        old = read(path)
        d = {k: v for k, v in dicts[lang].items() if k not in gone}
        for p in pairs:
            d[p[0]] = p[n]
        write(path, json.dumps(d, ensure_ascii=False, indent=1) + '\n', '\r\n' in old)
    subprocess.run(['node', 'i18n/build.js'], check=True)

    html = read('index.html')
    for name in ('gaiden.js', 'i18n/en.js', 'i18n/ja.js'):
        html, n = re.subn(rf'({re.escape(name)}\?v=)(\d+)', lambda m: m[1] + str(int(m[2]) + 1), html)
        if n != 1:
            sys.exit(f'index.html 找不到 {name}?v=，請手動更新')
    write('index.html', html, False)
    print('寫入完成。')


if __name__ == '__main__':
    main()
