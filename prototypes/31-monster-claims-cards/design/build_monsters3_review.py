# 把第三批魔物包成一個檔案給開發者試讀：python design/build_monsters3_review.py <輸出.html>
import sys, pathlib
HERE = pathlib.Path(__file__).parent.parent
read = lambda f: (HERE / f).read_text(encoding='utf-8')
MARK = "let style = 'woodcut';"
def src(f):
    s = read(f)
    if f == 'portraits.js':
        assert s.count(MARK) == 1
        s = s.replace(MARK, read('design/monsters3-portraits.js') + MARK)
    return '<script>' + s.replace('</script', '<\\/script') + '</script>\n'
js = ''.join(map(src, ['cards.js', 'events.js', 'portraits.js', 'office.js', 'newcomers.js', 'design/monsters3.js']))
pathlib.Path(sys.argv[1]).write_text(read('design/monsters3-review.template.html').replace('<!--DATA-->', js), encoding='utf-8')
