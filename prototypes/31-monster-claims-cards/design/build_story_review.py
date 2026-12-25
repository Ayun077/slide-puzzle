# 把「新角色＋新故事線＋第二部」包成一個檔案給開發者試讀：python design/build_story_review.py <輸出.html>
# 直接讀遊戲裡的資料檔，改了故事重跑一次就是最新版
import sys, pathlib
HERE = pathlib.Path(__file__).parent.parent
js = ''.join('<script>' + (HERE / f).read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>\n'
             for f in ['cards.js', 'events.js', 'portraits.js', 'office.js', 'comics.js', 'story.js', 'links.js', 'friends.js', 'hooks.js', 'newcomers.js'])
tpl = (HERE / 'design/story-review.template.html').read_text(encoding='utf-8')
pathlib.Path(sys.argv[1]).write_text(tpl.replace('<!--DATA-->', js), encoding='utf-8')
