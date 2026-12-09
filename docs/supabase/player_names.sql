-- 方塊森林：玩家自訂名字（tools/supabase_names.py 自動產生，不要手改）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
-- player_names：每位玩家一個名字（排行榜顯示用；沒設定的人沿用自動暱稱代號）
-- 只能透過 set_name() 改名：伺服器檢查長度（1～10 字）、只收字型裡有的字、不雅／冒充官方字詞
-- 有人取了不當的名字：delete from public.player_names where name = '那個名字';（他會變回自動暱稱），
-- 再把字詞加進 banned_words.txt 重新產生、執行 banned_words.sql

create table if not exists public.player_names (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 10),
  updated_at timestamptz not null default now()
);

alter table public.player_names enable row level security;
grant select on public.player_names to anon, authenticated;
drop policy if exists "player_names read" on public.player_names;
create policy "player_names read" on public.player_names for select using (true);
-- 沒有 insert／update 權限：只能用下面的 set_name()

create table if not exists public.banned_words (
  word text primary key,
  exact boolean not null default false
);
alter table public.banned_words enable row level security;  -- 沒有任何規則：外面讀不到
revoke all on public.banned_words from anon, authenticated;

-- 不雅／冒充官方字詞表（tools/supabase_names.py 由 banned_words.txt 自動產生，不要手改）
-- 整份覆蓋：先清空再放入。exact = true 表示整個名字剛好等於才不收
delete from public.banned_words;
insert into public.banned_words (word, exact) values
  ('admin', false),
  ('administrator', false),
  ('moderator', false),
  ('official', false),
  ('管理員', false),
  ('管理员', false),
  ('官方', false),
  ('客服', false),
  ('系統', false),
  ('系统', false),
  ('gm', true),
  ('blockforest', false),
  ('方塊森林', false),
  ('方块森林', false),
  ('crazygames', false),
  ('fuck', false),
  ('fuk', true),
  ('fck', true),
  ('shit', false),
  ('bitch', false),
  ('cunt', false),
  ('dick', false),
  ('cock', true),
  ('pussy', false),
  ('penis', false),
  ('vagina', false),
  ('porn', false),
  ('sex', true),
  ('nigger', false),
  ('nigga', false),
  ('faggot', false),
  ('fag', true),
  ('retard', false),
  ('rape', true),
  ('nazi', false),
  ('hitler', false),
  ('whore', false),
  ('slut', false),
  ('asshole', false),
  ('bastard', false),
  ('wanker', false),
  ('kys', true),
  ('killyourself', false),
  ('幹你', false),
  ('干你', false),
  ('幹妳', false),
  ('操你', false),
  ('肏', false),
  ('屌', false),
  ('屄', false),
  ('雞巴', false),
  ('鸡巴', false),
  ('懶叫', false),
  ('懒叫', false),
  ('靠北', false),
  ('靠杯', false),
  ('機掰', false),
  ('机掰', false),
  ('雞掰', false),
  ('鸡掰', false),
  ('媽的', false),
  ('妈的', false),
  ('他媽', false),
  ('他妈', false),
  ('你媽', false),
  ('你妈', false),
  ('三小', true),
  ('白痴', false),
  ('白癡', false),
  ('智障', false),
  ('腦殘', false),
  ('脑残', false),
  ('賤人', false),
  ('贱人', false),
  ('婊子', false),
  ('妓女', false),
  ('強姦', false),
  ('强奸', false),
  ('強暴', false),
  ('强暴', false),
  ('做愛', false),
  ('做爱', false),
  ('色情', false),
  ('傻逼', false),
  ('傻b', false),
  ('煞筆', false),
  ('煞笔', false),
  ('垃圾人', false),
  ('去死', false),
  ('自殺', false),
  ('自杀', false),
  ('法西斯', false),
  ('納粹', false),
  ('纳粹', false),
  ('死ね', false),
  ('しね', false),
  ('ちんこ', false),
  ('まんこ', false),
  ('きちがい', false)
on conflict (word) do update set exact = excluded.exact;

-- 名字檢查：'' = 可以用；empty / long / chars / banned = 不收的原因
create or replace function public.name_check(p_name text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n text := coalesce(p_name, '');
  norm text;
  ch text;
begin
  if n = '' then return 'empty'; end if;
  if char_length(n) > 10 then return 'long'; end if;
  foreach ch in array regexp_split_to_array(n, '') loop
    if strpos(' -.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyzª²³µ·¹º¼½¾ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿΣ①②③④々〆〇〡〢〣〤〥〦〧〨〩〱〲〳〴〵〸〹〺〻〼ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわゐゑをんゔゕゖゝゞゟァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヰヱヲンヴヵヶヷヸヹヺーヽヾヿ一丁七万丈三上下不与专且世丘丛东丟両丢两並个中丰串丸为主丽举久么义之乎乐乘九也习书买乱乾亂了予事二云互五井些亞亡交产享亮亲人什今介仍从仓他付仙代令以仪们仮仲件任份仿企伏伐休伙会伝伞传伤伴伸伺但位低住体佔何余作你佳併使來例供依便係俐保信修倉個倍們倒候借値值假偏做停側偶傍傑傘備傢催傳傷傾像僕僵價儀償優儲元充先光克兌免兑兔入內全兩八公六共关其具典内再冒写军冠冬冰冷冻准凉凌凍减凑几凶凸凹出击函分切划列则刚初删判別利刪别到制刷刺刻則削剋前剛剧剩剪副割創劃劇劍力功加务动助励効勇動務勝勢勤勵勺勻勾包化北匙匯匹区區十千升午半华单卖南卜占卡印危即卵卷卻历厚原厨去參又叉及友双反収发取受变叠叢口古句另只叫叭叮可台史右叶号吃各合吊同名后向吓吗吞否吧含听吵吹告员呢周呪味呼命和咒咕咖咚咩咪咬品員哪哼唄售唱啃啄商問啟啡啦啰啵善喇喔喘喜喝單嗎嗶嘗嘴器噴嚇囉囊四回因团団囪园困囲図围固图圃圆圈國圍園圓圖團土圣在地场圾均坏坐坑块坝坡垂垃型垫埃埋城域執基堆堡報場塊塔塗塘塞填塵墊増墙增墨壁壇壊壓壞壩士声売壳壶壺处备変复夏外多夜够夠夥大天太夫央失头夾奇奏奖套奥女奶好如始委姿婪子字存季孤学學它守安完官定宜宝实実宠客宣室宮害家容宽宿寄密寒寝實寧寫寬寵寶寸对导封射将將專尊尋對導小少尔尖尚就尺尻尽尾局层居届屋屑展属層屬山岔岩岳岸峰崖崩嵌川巡巣工左巫差己已巴巻巾币市布帆师希帐帘帚帥带師席帮帯帰帳帶常帽幀幅幕幣幫干平年并幸幹幻幼幽幾广広床序库应底店度座庫庭廓廚廣延建开弊式弓引张弦弧弱張強弹弾彈彎归当录形彩彫影彼往待很律後徑得從復循微德徽心必忘忙応快念忽怎思急性怪总恢息恶悅悉情惡想愈意愛感愿態慢慮慶憩憶懂應懒懶戏成我或战戚戦截戰戲戴戶户戸戻房所扁扇手才扎打払托扣扩找技把抓抖抗折抜択护抬抱押抽拆拇拉拋拍拐拔拖招拜拥择拱拷拼拾拿持挂指按挑挖挡挪振捆捡换捧捨据捲掃授掉掌排掘掛採探接控推掲揃描提插揚換揭揮援揺搖搜搬搭搶携摆摇摊摘摸摺撃撐撑撒撞撤播撮撲撿擁擇擊擋擎擔據擠擦擬擴擺攏攔攤支收改攻放故效救敗教敢散数敲整數文斑料斜斯新斷方於旁旅旋旗无日旧早时明易昔星映春昨是昼時晃晒晓晚晨晩普景晴晶暂暈暑暖暗暢暫暮暱曆曉曬曲曳更書替最會月有朋服望朝期木未末本术朵机杂权杆杉李材杖束条来杯杰東松板极析枕林枚果枝枠枫架柄某染柔柜查柱柴柵标树栗样根格栽框案桌桜桟档桶桿梅條梯梳棉棋棍棒棕棚棧森棱棵椅植検椰楓楚極楼楽榜様槽樁樂樑樓標模樣樱樸樹橋橘機橡橢橫檐檔檢檯檻櫃櫚櫻欄權次欢欲款歌歡止正此步歩歪歯歴歷歸死殊残殘段殼母毎每毒比毛毫毬毯气気氣水氷永求汗池汤汪決沈沉沒沙没河油治沾沿況泉法泛泡波泥注泳洋洞活洼派流浅浇测浜浪浮浴海涂消涟润涼淇淋淡淨深混淺清済渔減渡温測港渲游湊湖湯湿満源準溜溝溢溪溫溯滑滚满滩滴滾滿漁漂漏演漠漣漪漸潤潮澄澆澤激濕瀏灌灑灘灣火灯灰灵炉炸点為烟烤烩烫热焚無焦焰然焼煙照煩煮熄熏熟熱燈燙營燭燴燻爆爍爐爪爬爱爷爺爾牆片版牌牙牠牧物特牽犬状狀狂狐狗狠狩独狸猜猩猪猫猬獎獨獲玄率玉王玩环现玻珀珊珍珠班現球理琥琴琶瑚璃璧環瓜瓢瓣瓦瓶甘甜生產用甩田由甲电男町画界畑畔留略番畫異當疊疑疗疲痕痛療癒発登發白百的皆皇皮皺盆盏盒盔盖盗盘盜盞盤目直相盹盾省眉看真眠眨眩眼着睛睡睫矢知短矮石码砂破硬确碎碑碗碰確碼磚磨示礼祝神祭禁禮离禾秋种科秒秘租积称移稀程稍稜種稱稳稻穀積穩穫穴空穿突窄窓窗窝窩窪窮立站章端竹竿笆符第笼筆等筒答简箍算管箭箱節範築篮篱篷簡簷簽簾簿籃籠籤籬米粉粒粗粘精糊糕糖糸系糾紀約紅紋納純紙級素紫累細紳紹紺終組経結絡給絨統絲絵綁經続綠維網綴綿緊総緑緒線緞緣編緯練縁縄縫縮縷總績繁繃織繞繩繪繫繼續纏纖红约级纪纸纹线练组绅织经绑绒结绕绘给继绩续绳绵绷绿缀缎编缘缩缶缺罐罚罩置罰署羊美羞群義羽翅習翘翠翹翻老考者而耐耗耳聖聰聲聴聽肉肚肩育背胎胡胸能脂脆脈脊脑脖脚脫脱脸腦腮腰腳腾腿膀膠膨臂臉自至致與舉舊舌舞舟般舵船艇色节芒芥芦花苇苔若英苹茂范茅茶茸草荐荡药荷莓获菇菓華菱萝萤营萬落葉著董葦葱蒲蓋蓝蓬蓮蔓蔔蔥蕩薄薦薪藍藏藓藤藥蘆蘇蘋蘑蘚蘿虎處虛號虫虹虾蚓蚯蛋蛙蛛蜂蜒蜓蜘蜜蜥蜴蜻蜿蝙蝟蝠蝦蝴蝶螃螢蟲蟹蠟血行術街衝衣表衫衰袋袍袖被裁裂装裏裕裙補裝裡製複褲襟襪襯西要覆覇見規視覚親観覺覽觀见观规觉角解触觸言訂計訊討託記訪設許訴註詛詞試詭詰話該誌認誕語誤說説読誰調請論諧謎講謝證識譜警譯議護讀變讓计认让议记许设访证诅诉试话诞语说请读谁调谜谢谷豐豚豪豬貓貝負貨販貪責貴買費貼賃資賊賞賣賭賴購賽贈贊贏贝败货贩贪购贴贵费赏赞赤走起趁超越趟趣足跑距跟跨路跳踊踏踢踩蹦身躲躺車軌軍軒軟転軸軽較載輕輩輪輯輸轉车转轮软轻较辈辑输辦辨边辺込达过迎运近返还这进远连述迴迷追退送适逃选透逐途這通逛速造連週進逻遅遇遊運過道達遗遞遠適遮選遺避還邊邏那邻郁部都鄰配酬酷醒采釋里重野量金釘針釣鈕鈴鉛鉢鉤鉴鉻銀銅銷鋪鋸錄錘錢錦錨錯録錶鍊鍋鍍鍮鍵鎖鎚鎮鏡鏽鐘鐺鑑鑰鑲针钉钓钟钥钩钱铃铜银链销锁锅锚锦镇镜镶長长門閃閉開間関閣閱闇闖關门闪闭问闯间闹阁队阱防阳阻附陋降限院陣除险陰陶陷陸険陽隊階隔隙際隠隣隨險隱隻难雀集雑雕雙雜雞離難雨雪雲零雷電需震霜霧露靈青静靜非靠面靴鞋音韻響頁頂項順須預頒頓領頭頰頻頼顆題額顏顔願類顯页顶项顺预领颊颗题颜额風飄风飘飛飞食飲飽飾餅養餌餐餘饋饰饵饼首香馬駝駱騎験騰驗驟马驼骆验骑骨體高髪髮鬆鬍鬚鬢鬧鬱鬼魔魚鮭鮮鯉鯨鯰鯽鱒鱸鱼鲇鲈鲑鲜鲤鲫鲸鳟鳥鳩鴨鴿鵝鷗鷹鸟鸡鸥鸭鹅鹰鹿麗麥麦麻麼黃黄黑黒點鼓鼠鼻齊齒齢龍龙龜龟０１２３４５６７８９ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ', ch) = 0 then return 'chars'; end if;
  end loop;
  norm := lower(normalize(n, NFKC));
  norm := translate(norm, ' _-.·', '');
  if norm = '' then return 'empty'; end if;
  if exists (select 1 from public.banned_words b
             where (b.exact and norm = b.word) or (not b.exact and strpos(norm, b.word) > 0)) then
    return 'banned';
  end if;
  return '';
end;
$$;

revoke execute on function public.name_check(text) from public, anon, authenticated;

-- 改名：回傳 {ok, reason, name}；reason 多了 auth（沒登入）、wait（改太快，5 秒後再試）
create or replace function public.set_name(p_name text)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  n text := regexp_replace(btrim(coalesce(p_name, '')), '[[:space:]]+', ' ', 'g');
  why text;
begin
  if auth.uid() is null then
    return json_build_object('ok', false, 'reason', 'auth');
  end if;
  why := public.name_check(n);
  if why <> '' then
    return json_build_object('ok', false, 'reason', why);
  end if;
  if exists (select 1 from public.player_names where user_id = auth.uid() and updated_at > now() - interval '5 seconds') then
    return json_build_object('ok', false, 'reason', 'wait');
  end if;
  insert into public.player_names (user_id, name, updated_at) values (auth.uid(), n, now())
  on conflict (user_id) do update set name = excluded.name, updated_at = now();
  return json_build_object('ok', true, 'reason', '', 'name', n);
end;
$$;

revoke execute on function public.set_name(text) from public, anon;
grant execute on function public.set_name(text) to authenticated;

-- 2026-12-09 排行成績 = 第一次完美通關用時 − 連消加分（每 1 分算 1 秒）：加 chain 欄位（舊成績當 0）
alter table public.level_times add column if not exists chain integer not null default 0;
alter table public.level_times drop constraint if exists level_times_chain_range;
alter table public.level_times add constraint level_times_chain_range check (chain between 0 and 100);
grant insert (level_key, ms, name, chain) on public.level_times to authenticated;

-- 排行榜改成優先顯示自訂名字；名次看用時減掉連消加分，預設只取前 10 名（自己另外回傳）
drop function if exists public.level_board(text, int);
create or replace function public.level_board(p_key text, p_limit int default 10)
returns json
language sql
stable
as $$
  with ranked as (
    select t.user_id, coalesce(pn.name, t.name) as name, t.ms, t.chain,
           greatest(t.ms - t.chain * 1000, 0) as rank_ms, t.created_at,
           rank() over (order by greatest(t.ms - t.chain * 1000, 0)) as rk
    from public.level_times t
    left join public.player_names pn on pn.user_id = t.user_id
    where t.level_key = p_key
  ),
  top as (
    select * from ranked order by rk, created_at limit least(greatest(p_limit, 1), 100)
  )
  select json_build_object(
    'entries', coalesce((select json_agg(json_build_object(
        'rank', rk, 'name', name, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms, 'me', user_id = auth.uid()) order by rk, created_at) from top), '[]'::json),
    'me', (select json_build_object('rank', rk, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms) from ranked where user_id = auth.uid()),
    'total', (select count(*) from ranked)
  );
$$;

grant execute on function public.level_board(text, int) to anon, authenticated;
