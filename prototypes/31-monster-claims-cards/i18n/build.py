"""把 i18n/src/*.tsv（編號<TAB>譯文）組成遊戲用的 i18n/*.js。

用法（在 31-monster-claims-cards 資料夾）：
  node i18n/extract.js     # 先更新 strings.json（繁中原文清單）
  python i18n/build.py     # 產生 en.js、ja.js、ko.js、zh-Hans.js

簡體中文用 OpenCC 從繁中原文逐字轉換（tw2s；詞彙模式會把「哥布林」轉壞），少數用語在 FIX 手動改：
  pip install opencc-python-reimplemented
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = json.load(open(os.path.join(HERE, 'strings.json'), encoding='utf-8'))
PH = re.compile(r'\{\d+\}')


def write_js(lang, table):
    body = json.dumps(table, ensure_ascii=False, separators=(',', ':'))
    path = os.path.join(HERE, lang + '.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        src = '繁中原文（OpenCC 自動轉換）' if lang == 'zh-Hans' else 'i18n/src/%s.tsv' % lang
        f.write('// 自動產生，請改 %s 後執行 python i18n/build.py\n' % src)
        f.write('(window.DESK_I18N = window.DESK_I18N || {})[%s] = %s;\n' % (json.dumps(lang), body))
    print('%s.js：%d 句' % (lang, len(table)))


ok = True
for lang in ('en', 'ja', 'ko'):
    tsv = os.path.join(HERE, 'src', lang + '.tsv')
    got = {}
    for n, line in enumerate(open(tsv, encoding='utf-8'), 1):
        line = line.rstrip('\r\n')
        if not line.strip():
            continue
        i, _, text = line.partition('\t')
        got[int(i)] = text
    table = {}
    for i, zh in enumerate(SRC):
        if i not in got or not got[i].strip():
            print('[%s] 缺 %d：%s' % (lang, i, zh))
            ok = False
            continue
        if sorted(PH.findall(zh)) != sorted(PH.findall(got[i])):
            print('[%s] %d 佔位符不一致：%s ／ %s' % (lang, i, zh, got[i]))
            ok = False
        table[zh] = got[i]
    write_js(lang, table)

try:
    from opencc import OpenCC
    cc = OpenCC('tw2s')
    FIX = {'智慧财产权': '知识产权', '资料': '数据'}

    def hans(zh):
        s = cc.convert(zh)
        for a, b in FIX.items():
            s = s.replace(a, b)
        return s
    write_js('zh-Hans', {zh: hans(zh) for zh in SRC})
except ImportError:
    print('沒有安裝 OpenCC，略過簡體中文')
    ok = False

sys.exit(0 if ok else 1)
