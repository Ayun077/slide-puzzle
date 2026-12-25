// 劇情畫面：切り絵剪影風（米色紙底＋一枚色盤＋黑色剪影＋朱色點綴），跟 portraits.js 的人物立繪同一套語言。
// 全部用 canvas 程式繪製，不使用外部圖檔。用法：drawStoryScene(canvas, 編號, 語言)
//   1～8 序章（5 號已刪）；10～19 十區（10＋章節編號）；20 終章；21 借據；22 台子背面（第四個參數是爺爺寫的字）；23 還沒點燈的博多屋台
//   24 一疊信；25 兩個位子一個人；26 四十年前的雪地；27 保人欄；28 一堆借據；29 兩張椅子；30～39 十區還沒點燈（10～19 的紅改成灰）；40～45 常客送的爺爺的東西；50～63 突發事件
(function () {
const BLK='#17110d',PAPER='#efe4cc',GOLD='#e0b64a',S=720;let c,RED='#c8402a',font='Noto Serif TC';
const F=(fn,col=BLK)=>{c.beginPath();fn();c.fillStyle=col;c.fill()};
const C=(fn,w=3,col=PAPER)=>{c.beginPath();fn();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
const P=(fn,col=BLK,w=3)=>{F(fn,col);C(fn,w)};
const poly=p=>()=>{p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const ln=p=>()=>p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
const box=(x,y,w,h)=>()=>c.rect(x,y,w,h), disc=(x,y,r)=>()=>{c.moveTo(x+r,y);c.arc(x,y,r,0,7)}, ell=(x,y,a,b)=>()=>{c.moveTo(x+a,y);c.ellipse(x,y,a,b,0,0,7)};
const T=(t,x,y,s,col=PAPER,v)=>{c.fillStyle=col;c.font=`900 ${s}px "${font}",serif`;c.textAlign='center';c.textBaseline='middle';v?[...t].forEach((k,i)=>c.fillText(k,x,y+i*s*1.12)):c.fillText(t,x,y)};
const at=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
function card(col,x=360,y=340,r=292){F(box(0,0,S,S),PAPER);F(disc(x,y,r),col);c.save();c.globalAlpha=.1;let a=7;const R=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<500;i++){const u=R()*S,v=R()*S;C(ln([[u,v],[u+R()*16-8,v+R()*16-8]]),1,i%2?'#fff':'#5a3a1a')}c.restore();return R}
const lant=(x,y,w,h,t)=>{C(ln([[x,y-h/2-20],[x,y-h/2]]),4,BLK);P(ell(x,y,w/2,h/2),RED);[-.6,-.2,.2,.6].forEach(k=>C(ln([[x-w/2*Math.sqrt(1-k*k),y+k*h/2],[x+w/2*Math.sqrt(1-k*k),y+k*h/2]]),1.3,'rgba(23,17,13,.45)'));P(box(x-w*.28,y-h/2-6,w*.56,11),BLK,2);P(box(x-w*.28,y+h/2-5,w*.56,11),BLK,2);if(t)T(t,x,y-w*.22,w*.4,BLK,1)};
function frame(){C(box(5,5,S-10,S-10),5,BLK)}

const water=(y0,n=8)=>{F(box(0,y0,S,S-y0));for(let j=0;j<n;j++)for(let i=0;i<9;i++){const x=i*88+(j%2)*44-20,y=y0+28+j*27;if(y<704)C(()=>{c.moveTo(x,y);c.quadraticCurveTo(x+20,y-11,x+40,y)},2+j*.2)}};
const pagoda=(x,y,k,n=5)=>{for(let i=0;i<n;i++){const w=(104-i*11)*k,v=y-i*52*k;F(box(x-w*.3,v-38*k,w*.6,44*k));F(()=>{c.moveTo(x-w*.78,v-24*k);c.quadraticCurveTo(x-w*.4,v-36*k,x-w*.3,v-52*k);c.lineTo(x+w*.3,v-52*k);c.quadraticCurveTo(x+w*.4,v-36*k,x+w*.78,v-24*k);c.closePath()});C(ln([[x-w*.6,v-28*k],[x+w*.6,v-28*k]]),1.6)}F(box(x-3,y-(n*52+64)*k,6,70*k))};
// 翹簷屋頂：中心 x、簷口 y、寬 w、高 h
const roof=(x,y,w,h)=>{P(()=>{c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w*.36,y-h*.3,x-w*.3,y-h);c.lineTo(x+w*.3,y-h);c.quadraticCurveTo(x+w*.36,y-h*.3,x+w/2,y);c.quadraticCurveTo(x,y-h*.16,x-w/2,y);c.closePath()},BLK,3);for(let i=-3;i<=3;i++)C(ln([[x+i*w*.085,y-h+6],[x+i*w*.115,y-h*.2]]),1.5)};
const wins=(x,y,nx,ny,dx,dy,w,h,lit=-1)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){F(box(x+i*dx,y+j*dy,w,h),j*nx+i===lit?RED:PAPER);C(ln([[x+i*dx+w/2,y+j*dy],[x+i*dx+w/2,y+j*dy+h]]),2,BLK)}};
const coin=(x,y,r)=>{P(disc(x,y,r),GOLD,4);C(disc(x,y,r*.84),Math.max(1.5,r*.04),BLK);F(box(x-r*.25,y-r*.25,r*.5,r*.5));if(r>40)[['開',0,-.55],['元',0,.55],['通',.55,0],['寶',-.55,0]].forEach(([t,a,b])=>T(t,x+a*r,y+b*r,r*.34,BLK))};
const man=(x,y,k)=>{P(()=>{c.moveTo(x-42*k,y);c.quadraticCurveTo(x-40*k,y-104*k,x-20*k,y-124*k);c.lineTo(x+20*k,y-124*k);c.quadraticCurveTo(x+40*k,y-104*k,x+42*k,y);c.closePath()},BLK,3);P(disc(x,y-148*k,21*k),BLK,3);P(ell(x,y-160*k,33*k,9*k),BLK,2);F(box(x-16*k,y-178*k,32*k,16*k));P(poly([[x-24*k,y-126*k],[x+24*k,y-126*k],[x+30*k,y-108*k],[x-30*k,y-108*k]]),RED,2)};
const snow=(R,n,y=560)=>{for(let i=0;i<n;i++)F(disc(R()*S,R()*y,2+R()*4),PAPER)};
const gear=(x,y,r,n,col)=>{P(()=>{for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,q=(i%4<2)?r:r*.84;i?c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):c.moveTo(x+q,y)}c.closePath()},col,3);C(disc(x,y,r*.62),3);P(disc(x,y,r*.22),BLK,3)};
const bigBoard=(x,y,k)=>{P(()=>{c.moveTo(x-110*k,y);c.lineTo(x-110*k,y-270*k);c.quadraticCurveTo(x-110*k,y-370*k,x-10*k,y-370*k);c.lineTo(x+10*k,y-370*k);c.quadraticCurveTo(x+110*k,y-370*k,x+110*k,y-270*k);c.lineTo(x+110*k,y);c.closePath()},BLK,4);for(let j=0;j<7;j++)for(let i=0;i<6;i++){const q=x+(-78+i*30+(j%2)*10)*k,v=y+(-300+j*34)*k;F(disc(q,v,4.6*k),PAPER)}for(let i=0;i<5;i++)P(box(x+(-98+i*40)*k,y-52*k,36*k,36*k),i==2?RED:BLK,2.2)};
const stool=(x,y)=>{P(box(x-46,y-104,92,20),RED,3);[-32,32].forEach(d=>C(ln([[x+d,y-82],[x+d*1.3,y]]),7,PAPER));C(ln([[x-36,y-38],[x+36,y-38]]),4,PAPER)};
const iou=(x,y,a,k,X)=>at(x,y,a,()=>{c.scale(k,k);F(box(-92,-122,200,270));P(box(-100,-134,200,270),PAPER,1);C(box(-90,-124,180,250),2.5,BLK);if(X.v){T(X.loan,58,-92,36,BLK,1);for(let i=0;i<3;i++)C(ln([[18-i*28,-104],[18-i*28,[70,30,-6][i]]]),5,BLK)}else{T(X.loan,0,-92,34,BLK);for(let i=0;i<4;i++)C(ln([[-70,-54+i*24],[[66,40,60,20][i],-54+i*24]]),5,BLK)}C(disc(-46,84,30),5,RED);T(X.seal[0],-46,75,17,RED);T(X.seal[1],-46,94,17,RED)});
const SCENES={
 // 常客送的東西：40 麵碗、41 彈珠、42 帽子、43 小鐵鎚、44 老花眼鏡、45 手電筒
 40(X){card('#8a4a2a',360,330,290);F(box(0,590,S,130));C(ln([[0,592],[S,592]]),3);
  [250,360,470].forEach((x,i)=>C(()=>{c.moveTo(x,286);c.bezierCurveTo(x+46,240,x-46,190,x,140);c.bezierCurveTo(x+30,104,x-10,84,x+6,56-i%2*14)},7));
  C(ln([[560,150],[330,346]]),13,BLK);C(ln([[600,196],[356,352]]),13,BLK);C(ln([[560,150],[330,346]]),2);C(ln([[600,196],[356,352]]),2);
  P(()=>{c.moveTo(150,350);c.lineTo(570,350);c.bezierCurveTo(560,500,480,556,440,566);c.lineTo(280,566);c.bezierCurveTo(240,556,160,500,150,350);c.closePath()},RED,5);
  P(box(276,560,168,36),BLK,4);P(ell(360,350,210,34),BLK,5);F(ell(360,354,182,22),GOLD);[[280,350],[330,360],[392,350],[440,358]].forEach(([x,y])=>C(()=>{c.moveTo(x-22,y);c.quadraticCurveTo(x,y-13,x+22,y)},4,BLK));
  for(let i=0;i<7;i++){const x=206+i*52;C(poly([[x-16,410],[x+16,410],[x+16,434],[x-6,434],[x-6,422]]),4)}C(()=>{c.moveTo(168,458);c.quadraticCurveTo(360,486,552,458)},4)},
 41(X){card('#3b7a8f',360,330,290);F(box(0,590,S,130));C(ln([[0,592],[S,592]]),3);c.save();c.globalAlpha=.35;F(ell(390,598,190,22),PAPER);c.restore();
  P(disc(360,400,186),BLK,6);F(disc(360,400,168),'#2b5f74');
  c.save();c.beginPath();disc(360,400,168)();c.clip();F(()=>{c.moveTo(220,300);c.bezierCurveTo(330,300,300,470,420,560);c.bezierCurveTo(470,470,380,360,480,250);c.bezierCurveTo(380,210,260,230,220,300);c.closePath()},RED);F(()=>{c.moveTo(270,290);c.bezierCurveTo(360,320,340,450,430,520);c.bezierCurveTo(430,430,360,370,420,262);c.closePath()},GOLD);C(()=>c.arc(360,400,146,.3,1.4),8,'rgba(239,228,204,.6)');c.restore();
  F(ell(292,310,40,26));F(ell(292,310,38,24),PAPER);F(disc(250,362,10),PAPER);[[120,180],[590,170],[610,470]].forEach(([x,y],i)=>{const r=20-i*3;F(poly([[x,y-r],[x+r*.25,y-r*.25],[x+r,y],[x+r*.25,y+r*.25],[x,y+r],[x-r*.25,y+r*.25],[x-r,y],[x-r*.25,y-r*.25]]),PAPER)})},
 42(X){const R=card('#5f6e34',360,330,290);for(let i=0;i<46;i++){const x=R()*S,y=R()*560;C(ln([[x,y],[x-12,y+44]]),3)}F(box(0,590,S,130));C(ln([[0,592],[S,592]]),3);
  P(()=>{c.moveTo(212,486);c.lineTo(230,300);c.quadraticCurveTo(262,226,340,262);c.quadraticCurveTo(364,276,392,258);c.quadraticCurveTo(476,224,494,310);c.lineTo(510,486);c.closePath()},BLK,5);
  C(()=>{c.moveTo(300,262);c.quadraticCurveTo(350,330,352,372);c.moveTo(430,252);c.quadraticCurveTo(390,320,372,352)},3);
  F(()=>{c.moveTo(214,430);c.quadraticCurveTo(360,470,505,430);c.lineTo(511,486);c.quadraticCurveTo(360,530,208,486);c.closePath()},RED);C(()=>{c.moveTo(214,430);c.quadraticCurveTo(360,470,505,430)},3);
  P(()=>{c.moveTo(96,520);c.bezierCurveTo(160,440,200,486,212,486);c.quadraticCurveTo(360,530,510,486);c.bezierCurveTo(540,480,580,446,626,516);c.bezierCurveTo(560,590,170,596,96,520);c.closePath()},BLK,5);
  [[150,610],[560,618],[330,640]].forEach(([x,y])=>C(ell(x,y,40,9),2.5))},
 43(X){card('#2f4a7a',360,330,290);F(box(0,500,S,220),RED);C(ln([[0,502],[S,502]]),4);for(let i=0;i<9;i++)C(ln([[i*90,502],[i*90-30,720]]),1.5,'rgba(239,228,204,.35)');
  P(box(110,70,500,270),BLK,6);F(box(130,90,460,230),PAPER);F(()=>{c.moveTo(130,320);c.lineTo(130,250);c.lineTo(230,170);c.lineTo(320,250);c.lineTo(420,150);c.lineTo(590,280);c.lineTo(590,320);c.closePath()},'#2f5878');F(poly([[392,178],[420,150],[458,180],[430,188],[412,176]]),PAPER);C(ln([[360,90],[360,320]]),10,BLK);
  at(370,560,-.5,()=>{P(box(-190,-17,330,34),GOLD,4);C(ln([[-176,0],[60,0]]),2,BLK);P(box(96,-84,74,168),BLK,5);P(poly([[96,-84],[170,-84],[150,-128],[116,-128]]),BLK,4);C(ln([[112,-60],[112,60]]),3)});
  [[150,560,.4],[590,640,-.3],[520,540,.9]].forEach(([x,y,a])=>at(x,y,a,()=>{C(ln([[0,0],[0,54]]),7,BLK);C(ln([[-12,0],[12,0]]),8,BLK)}))},
 // 44 老花眼鏡：擺在釘了一排釘子的工作台上
 44(X){card('#4f6470',360,330,290);F(box(0,470,S,250),'#8a5a34');C(ln([[0,472],[S,472]]),6,BLK);[[540],[600],[660]].forEach(([y],i)=>C(()=>{c.moveTo(0,y);c.bezierCurveTo(200,y-14+i*9,460,y+20,S,y-4)},2,'rgba(23,17,13,.45)'));
  for(let i=0;i<9;i++){const x=72+i*72,a=i===6?.28:0;at(x,472,a,()=>{F(box(-5,-96,10,98));P(()=>c.ellipse(0,-98,19,7,0,0,7),BLK,3)})}
  [0,1].forEach(i=>{const x=236+i*248;F(disc(x+8,574,104),'rgba(23,17,13,.35)');F(disc(x,560,104));F(disc(x,560,88),PAPER);F(disc(x,560,80),'#a9c3c7');C(()=>c.arc(x,560,62,3.5,4.6),9);F(disc(x+34,592,7),PAPER)});
  C(()=>{c.moveTo(330,542);c.quadraticCurveTo(360,500,390,542)},22);C(()=>{c.moveTo(330,542);c.quadraticCurveTo(360,500,390,542)},15,BLK);
  [[136,534,40,420,66,396],[584,534,680,420,654,396]].forEach(([a,b,d,e,f,g])=>{[[21,PAPER],[14,BLK]].forEach(([w,k])=>C(()=>{c.moveTo(a,b);c.lineTo(d,e);c.quadraticCurveTo(d,e-26,f,g)},w,k))});
  F(poly([[560,196],[572,230],[606,242],[572,254],[560,288],[548,254],[514,242],[548,230]]),PAPER)},
 // 45 手電筒：照亮夜路
 45(X){const R=card('#443a63',360,330,290);snow(R,40,300);F(box(0,560,S,160));C(ln([[0,562],[S,562]]),3);
  F(poly([[412,330],[0,96],[0,560],[430,430]]),GOLD);F(poly([[412,346],[0,190],[0,500],[424,418]]),'#f3dc96');
  [[60,596,90,14],[210,622,120,16],[70,656,150,20],[330,672,130,18],[470,610,80,12]].forEach(([x,y,w,h])=>C(ell(x+w/2,y,w/2,h),3));
  P(box(150,330,16,232),BLK,3);P(poly([[112,306],[204,306],[190,350],[126,350]]),RED,4);C(ln([[140,400],[176,400]]),3);
  at(520,420,.3,()=>{P(poly([[-120,-74],[-64,-46],[-64,46],[-120,74]]),BLK,5);P(()=>c.ellipse(-120,0,20,76,0,0,7),PAPER,4);P(box(-64,-44,206,88),RED,5);[-30,-12,6].forEach(x=>C(ln([[x,-38],[x,38]]),3,BLK));P(box(40,-58,50,20),GOLD,4);P(box(142,-38,30,76),BLK,5);C(()=>c.arc(186,0,24,-1.2,1.2),7,BLK)});
  P(()=>{c.moveTo(720,560);c.lineTo(720,470);c.quadraticCurveTo(640,420,600,452);c.lineTo(556,508);c.quadraticCurveTo(566,540,612,534);c.lineTo(660,560);c.closePath()},BLK,4)},
 // 50～63 突發事件：不是哪個人來找你的事件，畫事件裡的東西，不放人物立繪
 // 50 提早打烊：鐵門拉下一半，月亮出來了
 50(X){card('#2b3f6b');F(disc(470,118,44),PAPER);[[260,110],[330,80],[220,150],[370,140]].forEach(([x,y])=>F(disc(x,y,5),PAPER));P(box(120,250,480,390),BLK,5);roof(360,262,600,96);F(box(150,290,420,350),GOLD);F(box(150,290,420,210));for(let y=320;y<500;y+=30)C(ln([[150,y],[570,y]]),3);P(box(150,488,420,22),RED,3);F(box(330,510,60,16));F(box(0,636,S,84));C(ln([[0,638],[S,638]]),4)},
 // 51 店貓睡在機台上
 51(X){card('#c0603a',360,300,280);bigBoard(360,860,1.35);P(()=>{c.moveTo(190,372);c.bezierCurveTo(180,250,330,214,430,250);c.bezierCurveTo(540,270,570,330,560,372);c.closePath()},BLK,5);
  P(()=>{c.moveTo(150,330);c.lineTo(150,232);c.lineTo(194,262);c.lineTo(238,262);c.lineTo(282,232);c.lineTo(282,330);c.quadraticCurveTo(270,384,216,384);c.quadraticCurveTo(162,384,150,330);c.closePath()},BLK,5);
  [186,246].forEach(x=>C(()=>c.arc(x,312,15,.3,2.84),5));F(poly([[208,334],[224,334],[216,344]]),RED);[[150,340,104,330],[150,350,106,358],[282,340,326,330],[282,350,326,358]].forEach(([a,b,d,e])=>C(ln([[a,b],[d,e]]),3));
  C(()=>{c.moveTo(552,352);c.bezierCurveTo(660,360,640,480,580,470)},34);C(()=>{c.moveTo(552,352);c.bezierCurveTo(660,360,640,480,580,470)},26,BLK);C(()=>{c.moveTo(178,374);c.quadraticCurveTo(216,396,256,374)},9,RED)},
 // 52 批發商：一箱箱同樣的零件
 52(X){card('#5f6e34');F(box(0,620,S,100));C(ln([[0,622],[S,622]]),4);[[110,420],[370,420],[240,210]].forEach(([x,y])=>{[-20,0,20].forEach((d,i)=>gear(x+62+i*58,y+6,38,8,i===1?RED:GOLD));P(box(x,y,240,204),BLK,5);[68,136].forEach(d=>C(ln([[x,y+d],[x+240,y+d]]),3));P(box(x+88,y+74,64,56),PAPER,2);gear(x+120,y+102,20,8,RED)})},
 // 53 兩個熔成一個：爐子
 53(X){card('#7a2f4f');F(box(0,640,S,80));P(box(450,60,90,240),BLK,5);P(()=>{c.moveTo(130,650);c.lineTo(130,360);c.quadraticCurveTo(140,240,360,240);c.quadraticCurveTo(580,240,590,360);c.lineTo(590,650);c.closePath()},BLK,6);for(let j=0;j<5;j++)C(ln([[136,600-j*58],[584,600-j*58]]),2.5);
  P(()=>{c.moveTo(210,600);c.lineTo(210,440);c.quadraticCurveTo(220,350,360,350);c.quadraticCurveTo(500,350,510,440);c.lineTo(510,600);c.closePath()},'#5a1a14',5);
  const fl=(x,w,h,k)=>F(()=>{c.moveTo(x-w,600);c.bezierCurveTo(x-w*1.2,600-h*.5,x-w*.1,600-h*.5,x,600-h);c.bezierCurveTo(x+w*.2,600-h*.6,x+w*1.2,600-h*.5,x+w,600);c.closePath()},k);fl(290,72,170,RED);fl(430,72,190,RED);fl(360,80,220,RED);fl(360,48,130,GOLD);gear(310,560,42,8,PAPER);gear(410,556,42,8,PAPER)},
 // 54 神轎
 54(X){card('#c8662e',360,300,290);F(box(0,680,S,40));
  P(box(30,496,660,26),BLK,4);P(box(30,540,660,26),BLK,4);for(let i=0;i<6;i++){const x=85+i*110;P(()=>{c.moveTo(x-50,722);c.quadraticCurveTo(x-46,664,x,660);c.quadraticCurveTo(x+46,664,x+50,722);c.closePath()},BLK,3);P(disc(x,626,36),BLK,3);C(ln([[x-34,614],[x+34,614]]),11,PAPER);C(ln([[x-31,614],[x+31,614]]),7,RED)}P(box(236,330,248,170),RED,5);[280,360,440].forEach(x=>P(box(x-24,360,48,110),BLK,3));P(box(210,474,300,28),GOLD,4);roof(360,336,440,120);C(()=>{c.moveTo(150,340);c.quadraticCurveTo(360,300,570,340)},8,GOLD);
  P(disc(360,196,20),GOLD,4);P(()=>{c.moveTo(360,180);c.bezierCurveTo(300,150,290,100,250,96);c.bezierCurveTo(300,70,350,100,362,130);c.bezierCurveTo(376,96,430,70,474,96);c.bezierCurveTo(430,104,420,150,360,180);c.closePath()},GOLD,4);[190,530].forEach(x=>{C(ln([[x,340],[x,420]]),4,RED);P(disc(x,430,14),GOLD,3)})},
 // 55 學徒：鉗子夾起一根細釘
 55(X){card('#3b7a8f');F(box(0,520,S,200),'#8a5a34');C(ln([[0,522],[S,522]]),6,BLK);[90,210,510,630].forEach(x=>{F(box(x-6,430,12,96));P(ell(x,428,24,9),BLK,3)});F(ell(360,524,26,9));C(ln([[360,400],[360,490]]),16,BLK);P(ell(360,396,34,12),RED,4);
  at(360,392,.35,()=>{[-1,1].forEach(k=>{P(()=>{c.moveTo(k*4,14);c.quadraticCurveTo(k*62,-10,k*44,-90);c.lineTo(k*14,-104);c.quadraticCurveTo(k*26,-40,k*4,14);c.closePath()},BLK,5);C(()=>{c.moveTo(k*-20,-100);c.quadraticCurveTo(k*-90,-190,k*-62,-330)},44);C(()=>{c.moveTo(k*-20,-100);c.quadraticCurveTo(k*-90,-190,k*-62,-330)},34,RED)});P(disc(0,-98,24),GOLD,4)})},
 // 56 打鐵：鐵砧、鎚子、火花
 56(X){card('#4a5568');F(box(0,640,S,80));C(ln([[0,642],[S,642]]),4);P(()=>{c.moveTo(90,392);c.lineTo(560,392);c.lineTo(640,404);c.quadraticCurveTo(570,476,450,480);c.quadraticCurveTo(430,540,510,600);c.lineTo(510,650);c.lineTo(210,650);c.lineTo(210,600);c.quadraticCurveTo(290,540,270,480);c.quadraticCurveTo(140,470,90,392);c.closePath()},BLK,6);gear(300,360,46,8,RED);
  at(420,250,.5,()=>{P(box(-20,-20,300,36),GOLD,4);P(box(-92,-74,104,148),BLK,5);C(ln([[-72,-50],[-72,50]]),4)});[[170,330,110,280],[200,290,160,220],[250,270,236,190],[150,372,70,350],[360,330,378,300]].forEach(([a,b,d,e])=>C(ln([[a,b],[d,e]]),9,GOLD))},
 // 57 隔壁店：兩間並排的店，中間遞過來一個齒輪
 57(X){card('#5a3a7e');[[176,RED],[544,PAPER]].forEach(([x,k])=>{P(box(x-140,300,280,350),BLK,5);roof(x,312,340,100);[-90,-30,30,90].forEach(d=>P(box(x+d-29,330,58,92),k,3));F(box(x-90,440,180,210),GOLD);C(ln([[x,440],[x,650]]),6,BLK);C(ln([[x-90,540],[x+90,540]]),4,BLK)});F(box(0,646,S,74));C(ln([[0,648],[S,648]]),4);gear(360,520,82,10,RED)},
 // 58 店長招待：一杯熱茶、一串點心
 58(X){card('#1f5a4e');F(box(0,590,S,130));C(ln([[0,592],[S,592]]),3);P(ell(360,600,300,44),RED,5);[220,300].forEach((x,i)=>C(()=>{c.moveTo(x,330);c.bezierCurveTo(x+40,290,x-40,240,x,190-i*20)},8));P(()=>{c.moveTo(130,370);c.lineTo(390,370);c.quadraticCurveTo(390,560,340,590);c.lineTo(180,590);c.quadraticCurveTo(130,560,130,370);c.closePath()},BLK,6);P(ell(260,370,130,26),'#7d9a4a',5);C(()=>{c.moveTo(136,450);c.quadraticCurveTo(260,480,384,450)},6,RED);
  C(ln([[440,590],[620,250]]),14);C(ln([[440,590],[620,250]]),8,BLK);[[600,290,'#e8a0a8'],[556,373,PAPER],[512,456,'#7d9a4a']].forEach(([x,y,k])=>{P(disc(x,y,50),k,4);C(disc(x,y,50),5,BLK)})},
 // 59 神祕零件箱：蓋子開了一條縫
 59(X){card('#443a63');F(box(0,630,S,90));C(ln([[0,632],[S,632]]),4);F(poly([[170,350],[150,170],[570,170],[550,350]]),'rgba(224,182,74,.55)');gear(270,320,62,9,RED);gear(440,312,70,10,GOLD);P(box(130,360,460,280),BLK,6);[450,545].forEach(y=>C(ln([[130,y],[590,y]]),3));[[130,360],[546,360]].forEach(([x,y])=>P(box(x,y,44,280),BLK,4));at(360,250,-.16,()=>{P(box(-260,-26,520,52),BLK,5);[-200,200].forEach(x=>F(disc(x,0,8),PAPER))});P(disc(360,500,72),RED,5);T('?',360,506,104,PAPER)},
 // 60 磨珠：布上一顆擦亮的珠子
 60(X){card('#8a6a1f');F(box(0,600,S,120));C(ln([[0,602],[S,602]]),3);P(()=>{c.moveTo(70,620);c.quadraticCurveTo(120,500,240,520);c.quadraticCurveTo(360,470,480,520);c.quadraticCurveTo(610,500,656,620);c.quadraticCurveTo(520,670,360,650);c.quadraticCurveTo(200,680,70,620);c.closePath()},RED,5);C(()=>{c.moveTo(130,600);c.quadraticCurveTo(200,560,260,600);c.moveTo(470,600);c.quadraticCurveTo(540,550,600,600)},4);P(disc(360,380,170),BLK,6);F(disc(360,380,152),'#a9c3c7');F(()=>{c.arc(360,380,152,.2,2.4);c.quadraticCurveTo(380,470,510,410);c.closePath()},'#2f5878');F(ell(300,310,46,30),PAPER);[[150,190,44],[590,210,56],[560,90,26]].forEach(([x,y,r])=>F(poly([[x,y-r],[x+r*.22,y-r*.22],[x+r,y],[x+r*.22,y+r*.22],[x,y+r],[x-r*.22,y+r*.22],[x-r,y],[x-r*.22,y-r*.22]]),PAPER))},
 // 61 花瓣祭：中央的花打開
 61(X){card('#2f5d50');F(box(0,640,S,80));C(()=>{c.moveTo(360,430);c.quadraticCurveTo(340,560,360,650)},26,BLK);[[-1],[1]].forEach(([k])=>P(()=>{c.moveTo(360,640);c.quadraticCurveTo(360+k*60,500,360+k*210,480);c.quadraticCurveTo(360+k*170,620,360,640);c.closePath()},BLK,4));
  [-1.05,1.05,-.55,.55,0].forEach((a,i)=>at(360,450,a,()=>P(()=>{c.moveTo(0,0);c.bezierCurveTo(-110,-110,-70,-250,0,-320);c.bezierCurveTo(70,-250,110,-110,0,0);c.closePath()},i>3?'#e8a0a8':RED,5)));P(disc(360,420,46),GOLD,5);[[110,250],[620,270],[560,90],[150,90]].forEach(([x,y],i)=>at(x,y,i,()=>F(ell(0,0,24,12),'#e8a0a8')))},
 // 62 店主秘藏珠：小木盒裡一顆金珠
 62(X){card('#7a4a24');F(box(0,620,S,100));C(ln([[0,622],[S,622]]),4);for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;C(ln([[360+Math.cos(a)*190,390+Math.sin(a)*190],[360+Math.cos(a)*270,390+Math.sin(a)*270]]),9,GOLD)}P(poly([[150,440],[210,330],[510,330],[570,440]]),RED,5);P(disc(360,380,122),GOLD,6);C(disc(360,380,122),6,BLK);F(()=>{c.moveTo(300,300);c.bezierCurveTo(400,330,330,430,430,470);c.bezierCurveTo(470,400,410,320,360,276);c.closePath()},RED);F(ell(312,326,30,20),PAPER);P(box(130,440,460,196),BLK,6);C(box(152,462,416,152),3);P(box(326,424,68,60),GOLD,4);C(disc(360,460,10),6,BLK)},
 // 63 停電：招牌暗了，只剩一點火光
 63(X){F(box(0,0,S,S),'#1b2030');F(disc(360,300,270),'#3a3348');F(disc(360,300,180),'#7a5a2c');[[96,150],[624,150]].forEach(([x,y])=>{const r=RED;RED='#4a4248';lant(x,y,110,150);RED=r});P(()=>{c.moveTo(360,150);c.bezierCurveTo(440,260,430,330,360,340);c.bezierCurveTo(290,330,280,260,360,150);c.closePath()},RED,4);F(()=>{c.moveTo(360,230);c.bezierCurveTo(396,280,392,326,360,330);c.bezierCurveTo(328,326,324,280,360,230);c.closePath()},GOLD);C(ln([[360,330],[360,372]]),8,BLK);P(()=>{c.moveTo(300,376);c.quadraticCurveTo(360,356,420,376);c.lineTo(420,600);c.lineTo(300,600);c.closePath()},PAPER,3);C(()=>{c.moveTo(326,376);c.lineTo(326,440);c.moveTo(396,376);c.lineTo(396,410)},14,'#cdbf9f');P(ell(360,606,170,34),GOLD,5);F(box(0,640,S,80));C(ln([[0,642],[S,642]]),3)},
 // 總裁寫來的一疊信
 24(X){const R=card('#2b3f6b');F(box(0,480,S,240));C(ln([[0,480],[S,480]]),4);for(let i=0;i<6;i++)C(ln([[R()*300,520+i*32],[380+R()*340,520+i*32]]),1.6,'#5d4a3a');
  const env=(x,y,a,top)=>at(x,y,a,()=>{F(box(-196,-112,408,240));P(box(-204,-122,408,240),PAPER,1);C(box(-204,-122,408,240),3,BLK);C(ln([[-204,-122],[0,18],[204,-122]]),3,BLK);if(top){P(disc(0,14,44),RED,3);C(disc(0,14,35),2);T('帝',0,16,42)}});
  [[330,590,-.16],[396,560,.12],[344,520,-.05],[378,478,.09],[350,430,-.06],[366,376,.04]].forEach(([x,y,r],i)=>env(x,y,r,i==5))},
 // 兩個位子，一個人
 25(X){card('#1f5a4e',360,320,296);F(box(0,600,S,120));C(ln([[0,602],[S,602]]),4);c.save();c.globalAlpha=.25;F(poly([[470,40],[540,40],[640,640],[390,640]]),PAPER);c.restore();
  bigBoard(360,600,1.22);stool(226,690);stool(506,690);man(226,640,1.25)},
 // 四十年前雪地裡那一場
 26(X){const R=card('#2f5878',360,320,296);F(disc(520,150,42),PAPER);F(poly([[60,520],[220,300],[330,430],[450,270],[670,520]]));C(ln([[184,350],[220,300],[252,338]]),6);C(ln([[412,326],[450,270],[500,330]]),6);
  F(box(0,560,S,160),PAPER);C(ln([[0,560],[S,560]]),5,BLK);bigBoard(360,610,.95);man(146,664,1.35);man(580,664,1.35);for(let i=0;i<9;i++)F(ell(60+i*76,690+(i%2)*10,9,4),BLK);snow(R,90,620)},
 // 保人那一欄
 27(X){card('#5a3a7e');at(360,360,-.03,()=>{F(box(-226,-286,470,590));P(box(-240,-300,470,590),PAPER,1);C(box(-222,-282,434,554),4,BLK);
   if(X.v){for(let i=0;i<4;i++)C(ln([[176-i*42,-250],[176-i*42,[220,170,226,110][i]]]),7,BLK);F(box(-200,-260,178,510),'#ead7a6');C(box(-200,-260,178,510),4,RED);T(X.guar,-111,-196,X.guar.length>2?58:76,BLK,1)}
   else{for(let i=0;i<5;i++)C(ln([[-190,-240+i*40],[[180,120,160,90,150][i],-240+i*40]]),7,BLK);F(box(-200,-30,390,280),'#ead7a6');C(box(-200,-30,390,280),4,RED);T(X.guar,-5,8,44,BLK)}
   at(X.v?-111:-5,150,-.06,()=>{C(disc(0,0,74),8,RED);C(disc(0,0,61),2.5,RED);T(X.seal[0],0,-23,42,RED);T(X.seal[1],0,25,42,RED)})})},
 // 被人一張一張買走的借據，每張都蓋著同一個印
 28(X){card('#8a6a1f');F(box(0,560,S,160));C(ln([[0,560],[S,560]]),4);
  [[150,300,-.3],[560,290,.28],[250,230,-.12],[470,226,.13]].forEach(([x,y,r])=>iou(x,y,r,1.02,X));iou(360,330,.02,1.28,X);
  for(let k=0;k<3;k++)for(let i=0;i<[5,7,4][k];i++){const x=[130,360,600][k],y=664-i*19;P(ell(x,y,62,17),GOLD,3);C(ell(x,y,48,11),2,BLK)}},
 // 結局：兩張椅子都有人坐
 29(X){SCENES[25](X);man(506,640,1.25)},
 // 借據：一張攤在桌上的舊紙，角落蓋著爺爺店裡的印
 21(X){const R=card('#4a5568');F(box(0,470,S,250));C(ln([[0,470],[S,470]]),4);for(let i=0;i<7;i++)C(ln([[R()*300,510+i*30],[380+R()*340,510+i*30]]),1.6,'#5d4a3a');
  at(360,346,.045,()=>{F(poly([[-190,-262],[204,-262],[204,276],[-190,276]]));P(poly([[-204,-276],[190,-276],[190,262],[-204,262]]),PAPER,1);C(box(-188,-260,362,506),3,BLK);
   if(X.v){T(X.loan,118,-190,72,BLK,1);for(let i=0;i<4;i++)C(ln([[46-i*46,-214],[46-i*46,[150,96,124,20][i]]]),7,BLK)}
   else{T(X.loan,-6,-198,62,BLK);for(let i=0;i<5;i++)C(ln([[-150,-118+i*44],[[140,90,120,60,104][i],-118+i*44]]),7,BLK)}
   at(-104,152,-.07,()=>{P(disc(0,0,70),PAPER,1);C(disc(0,0,66),8,RED);C(disc(0,0,54),2.5,RED);T(X.seal[0],0,-21,38,RED);T(X.seal[1],0,23,38,RED)});
   at(92,X.v?176:170,.14,()=>{C(box(-52,-30,104,60),6,RED);T(X.paid,0,2,X.v?40:34,RED)})});
  // 爺爺的印旁邊拉一圈金線，眼睛先看到它
  C(disc(252,492,90),5,GOLD)},
 // 台子背面：木板、橫條、露出來的釘尖，中間是爺爺寫的字
 22(X,note){card('#7a4a24',360,350,300);const W='#c9985a',D='#8a5a2b';
  const body=k=>()=>{c.moveTo(130+k,690);c.lineTo(130+k,250);c.quadraticCurveTo(130+k,50+k,330,50+k);c.lineTo(390,50+k);c.quadraticCurveTo(590-k,50+k,590-k,250);c.lineTo(590-k,690);c.closePath()};
  F(body(-10));P(body(0),W,2);c.save();c.beginPath();body(0)();c.clip();[222,314,406,498].forEach(x=>C(ln([[x,40],[x,700]]),3,D));
  for(let i=0;i<26;i++){const x=140+(i*97)%440,y=70+(i*151)%600;C(()=>{c.moveTo(x,y);c.quadraticCurveTo(x+4,y+24,x-2,y+52)},1.5,D)}c.restore();C(body(14),2.5,D);
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){const x=196+i*55+(j%2)*-18,y=118+j*26;if(Math.abs(x-360)>(j?220:150))continue;F(poly([[x-4,y+5],[x+4,y+5],[x,y-9]]))}
  [[150,196],[150,596]].forEach(([x,y])=>{P(box(x-34,y,488,38),D,3);[x-12,x+432].forEach(q=>{F(disc(q,y+19,7));C(ln([[q-4,y+19],[q+4,y+19]]),2)})});
  const t=String(note||'').trim();if(!t)return;let h=3;const J=()=>((h=(h*16807)%2147483647)/2147483647-.5);
  if(X.v){const cols=t.split('|').filter(Boolean),n0=t.split('|').length,s=Math.min(76,400/n0/1.2,(326-6*(n0-1))/1.05/Math.max(...t.split('|').map(k=>k.length))),g=s*1.32,x0=360+(cols.length-1)*g/2;
   cols.forEach((k,i)=>[...k].forEach((ch,j)=>{const p=/[。、，]/.test(ch);at(x0-i*g+J()*4+(p?s*.5:0),262+s/2+j*s*1.05+i*6-(p?s*.5:0),J()*.09,()=>T(ch,0,0,s*(1+J()*.1),BLK))}))}
  else{const ws=t.split(' '),ls=[];c.font=`900 46px "${font}",serif`;let l='';ws.forEach(w=>{const n=l?l+' '+w:w;if(c.measureText(n).width>380&&l){ls.push(l);l=w}else l=n});ls.push(l);ls.forEach((k,i)=>at(360+J()*8,416+(i-(ls.length-1)/2)*62,-.015+J()*.02,()=>T(k,0,0,46,BLK)))}},
 // 同一家屋台，燈還沒點上：紅的全變灰，打贏首領後換回 8 號
 23(X){const r=RED;RED='#6d665c';SCENES[8](X);RED=r;c.save();c.globalAlpha=.34;F(box(0,0,S,S),'#1b2030');c.restore()},
 1(X){const R=card('#2b3f6b');F(disc(252,150,44),PAPER);
  for(let i=0;i<5;i++){const w=104-i*11,y=470-i*52;F(box(338-w*.3,y-38,w*.6,44));F(()=>{c.moveTo(338-w*.78,y-24);c.quadraticCurveTo(338-w*.4,y-36,338-w*.3,y-52);c.lineTo(338+w*.3,y-52);c.quadraticCurveTo(338+w*.4,y-36,338+w*.78,y-24);c.closePath()});C(ln([[338-w*.6,y-28],[338+w*.6,y-28]]),1.6)}F(box(335,146,6,70));
  F(poly([[0,96],[206,250],[206,560],[0,690]]));F(poly([[0,62],[244,240],[230,272],[0,128]]));C(ln([[0,120],[228,268]]),3);C(ln([[0,62],[244,240]]),11);
  for(let i=0;i<3;i++){const x=26+i*62,t=i*.3;F(poly([[x,276+t*70],[x+42,296+t*70],[x+42,404+t*18],[x,414+t*18]]),i==2?RED:PAPER);C(ln([[x+14,282+t*70],[x+14,412+t*18]]),4,BLK);C(ln([[x+28,289+t*70],[x+28,408+t*18]]),4,BLK);C(ln([[x,342+t*44],[x+42,348+t*44]]),4,BLK)}
  F(poly([[0,690],[206,560],[470,560],[720,650],[720,720],[0,720]]),PAPER);
  F(box(438,220,290,470));F(poly([[392,236],[470,146],[720,118],[720,236]]));C(ln([[470,146],[720,118]]),12);C(ln([[392,236],[470,146]]),12);C(ln([[404,240],[720,240]]),3);
  C(box(462,258,244,58),3);T(X.shop,584,288,X.v?42:26);for(let y=346;y<676;y+=21)C(ln([[476,y],[696,y]]),2.4);
  c.save();c.translate(588,470);c.rotate(-.05);F(box(-40,-52,80,104),PAPER);C(box(-40,-52,80,104),3,BLK);for(let i=0;i<4;i++)C(ln([[24-i*14,-38],[24-i*14,22-(i%2)*14]]),3,BLK);F(box(-30,22,20,20),RED);c.restore();
  lant(436,384,56,88);
  P(()=>{c.moveTo(284,664);c.quadraticCurveTo(286,560,306,540);c.lineTo(346,540);c.quadraticCurveTo(366,560,370,664);c.closePath()},BLK,3);P(disc(326,516,22),BLK,3);P(ell(326,504,34,9),BLK,2);F(box(310,486,32,16));P(poly([[302,538],[350,538],[356,556],[298,556]]),RED,2);C(ln([[326,560],[326,656]]),2);F(box(304,664,14,18));F(box(334,664,14,18));
  for(let i=0;i<70;i++)F(disc(R()*S,R()*560,2+R()*4),PAPER)},
 3(X){card('#7a4a24',390,330,290);
  C(ln([[430,0],[430,78]]),6,BLK);P(poly([[372,132],[404,78],[456,78],[488,132]]),BLK);F(ell(430,134,40,10),PAPER);c.save();c.globalAlpha=.3;F(poly([[392,138],[468,138],[640,640],[230,640]]),PAPER);c.restore();
  c.save();c.translate(540,432);c.rotate(.13);P(()=>{c.moveTo(-150,214);c.lineTo(-150,-100);c.quadraticCurveTo(-150,-220,-30,-220);c.lineTo(50,-220);c.quadraticCurveTo(170,-220,170,-100);c.lineTo(170,214);c.closePath()},BLK,4);C(()=>{c.moveTo(-130,196);c.lineTo(-130,-96);c.quadraticCurveTo(-130,-200,-28,-200);c.lineTo(48,-200);c.quadraticCurveTo(150,-200,150,-96);c.lineTo(150,196);c.closePath()},2.5);
  for(let j=0;j<7;j++)for(let i=0;i<6;i++){const x=-104+i*44+(j%2)*18,y=-140+j*40;if(!(x<-70&&y>-10&&y<70))F(disc(x,y,6.5),j==4&&i==3?RED:PAPER)}for(let i=0;i<5;i++)P(box(-126+i*55,150,49,42),i==2?RED:BLK,2.5);c.restore();
  // 祖父側臉剪影：臉朝右
  F(()=>{c.moveTo(36,660);c.quadraticCurveTo(44,440,120,376);c.quadraticCurveTo(140,360,140,330);c.bezierCurveTo(96,290,104,196,172,184);c.bezierCurveTo(232,176,258,210,256,246);c.quadraticCurveTo(254,256,262,266);c.quadraticCurveTo(282,284,276,294);c.quadraticCurveTo(272,300,260,300);c.lineTo(264,312);c.lineTo(256,318);c.quadraticCurveTo(262,326,256,334);c.quadraticCurveTo(254,352,230,352);c.quadraticCurveTo(212,354,208,346);c.quadraticCurveTo(210,372,240,390);c.quadraticCurveTo(300,430,304,660);c.closePath()});
  F(poly([[112,222],[256,216],[260,238],[112,250]]),PAPER);F(disc(236,228,7),RED);F(poly([[114,226],[72,208],[86,236],[66,256],[114,248]]),PAPER);
  C(disc(238,268,14),3);C(ln([[224,266],[164,262]]),3);F(()=>{c.moveTo(238,304);c.quadraticCurveTo(262,296,280,312);c.quadraticCurveTo(256,318,238,304)},PAPER);C(()=>{c.arc(160,284,13,-1,3.6)},3);
  C(ln([[212,392],[228,470],[204,656]]),4);C(disc(112,540,44),5);T('釘',112,542,60);
  P(()=>{c.moveTo(128,430);c.quadraticCurveTo(230,560,348,486);c.quadraticCurveTo(372,470,386,486);c.quadraticCurveTo(392,506,370,516);c.quadraticCurveTo(226,632,96,512);c.closePath()},BLK,3.5);
  P(()=>{c.moveTo(196,402);c.quadraticCurveTo(268,436,318,346);c.quadraticCurveTo(334,326,352,344);c.quadraticCurveTo(358,360,344,374);c.quadraticCurveTo(288,492,184,462);c.closePath()},BLK,3.5);
  c.save();c.translate(340,350);c.rotate(.6);P(box(-7,-124,14,140),BLK,3);P(box(-22,-156,80,38),RED,3);c.restore();[[402,452,426,440],[408,470,434,470],[402,488,424,502]].slice(0,0).concat([[380,496,414,484],[404,456,424,446],[412,506,432,512]]).forEach(p=>C(ln([[p[0],p[1]],[p[2],p[3]]]),4.5,RED));
  F(box(0,648,S,72));C(ln([[0,652],[S,652]]),3);[[60,690],[96,684],[600,690],[640,682]].forEach(([x,y])=>{C(ln([[x,y],[x+22,y+3]]),4);F(disc(x,y,5.5),PAPER)})},
 8(X){const R=card('#3b4a7c',360,330,300);
  for(let i=0;i<12;i++){const h=46+R()*86;F(box(i*62-6,470-h,56,h));for(let k=0;k<3;k++)if(R()<.6)F(box(i*62+6+(k%2)*22,484-h+(k>>1)*24,9,13),PAPER)}
  F(box(0,466,S,254));for(let i=0;i<9;i++)C(ln([[R()*S,486+R()*30],[0,0]].map((p,k,a)=>k?[a[0][0]+40,a[0][1]]:p)),2);
  F(box(140,210,440,290),PAPER);F(box(124,190,16,470));F(box(580,190,16,470));
  for(let i=0;i<5;i++){C(box(162+i*86,342,46,66),3,BLK);C(ln([[185+i*86,352],[185+i*86,396]]),5,BLK)}
  F(()=>{c.moveTo(270,510);c.quadraticCurveTo(268,424,330,406);c.lineTo(390,406);c.quadraticCurveTo(452,424,450,510);c.closePath()});F(ell(360,366,42,50));P(poly([[316,334],[404,334],[406,354],[314,354]]),PAPER,1);F(disc(360,344,6.5),RED);C(ln([[338,370],[350,368]]),3);C(ln([[370,368],[382,370]]),3);C(()=>{c.moveTo(344,390);c.quadraticCurveTo(360,402,376,390)},3);C(ln([[334,410],[360,446],[386,410]]),3);
  P(poly([[64,208],[120,120],[600,120],[656,208]]),BLK,4);for(let i=1;i<9;i++)C(ln([[64+i*65.8,206],[120+i*53.3,122]]),2);
  X.noren.forEach((t,i)=>{const x=148+i*106;P(()=>{c.moveTo(x+3,212);c.lineTo(x+103,212);c.lineTo(x+98,310);c.quadraticCurveTo(x+53,324,x+6,308);c.closePath()},RED,3);T(t,x+53,262,X.v?60:40)});
  lant(76,330,78,118,X.ramen);lant(644,330,78,118,X.ramen);
  P(box(92,492,536,34),BLK,3.5);for(let i=1;i<8;i++)C(ln([[112+i*62,530],[112+i*62,660]]),2);
  [196,524].forEach(x=>{[-22,0,22].forEach(d=>C(()=>{c.moveTo(x+d,440);c.bezierCurveTo(x+d-16,420,x+d+16,404,x+d,380)},5,x<360||1?BLK:PAPER));P(()=>{c.moveTo(x-50,450);c.quadraticCurveTo(x-42,490,x-20,492);c.lineTo(x+20,492);c.quadraticCurveTo(x+42,490,x+50,450);c.closePath()},BLK,3);C(ln([[x-44,464],[x+44,464]]),4,RED)});
  P(()=>{c.moveTo(384,720);c.quadraticCurveTo(380,590,430,568);c.lineTo(508,568);c.quadraticCurveTo(558,590,554,720);c.closePath()},BLK,4);P(disc(469,520,42),BLK,4);P(poly([[426,562],[512,562],[520,590],[418,590]]),RED,3);P(box(170,626,92,15),BLK,3);C(ln([[188,642],[180,720]]),4);C(ln([[244,642],[252,720]]),4)},
 12(X){card('#b5472f',360,330,292);
  F(()=>{c.moveTo(0,450);c.quadraticCurveTo(80,300,190,372);c.quadraticCurveTo(250,290,350,396);c.quadraticCurveTo(480,330,560,392);c.quadraticCurveTo(650,330,720,420);c.lineTo(720,480);c.lineTo(0,480);c.closePath()});C(()=>{c.moveTo(20,446);c.quadraticCurveTo(90,324,186,392);c.moveTo(270,400);c.quadraticCurveTo(300,350,350,410)},2);
  F(box(0,470,S,250));for(let j=0;j<9;j++)for(let i=0;i<9;i++){const x=i*88+(j%2)*44-20,y=500+j*26;C(()=>{c.moveTo(x,y);c.quadraticCurveTo(x+20,y-11,x+40,y)},2+j*.2)}
  P(()=>{c.moveTo(118,150);c.quadraticCurveTo(360,212,602,150);c.lineTo(612,186);c.quadraticCurveTo(360,236,108,186);c.closePath()},BLK,4);P(()=>{c.moveTo(142,198);c.quadraticCurveTo(360,240,578,198);c.lineTo(574,220);c.quadraticCurveTo(360,256,146,220);c.closePath()},RED,3);P(box(132,296,456,28),BLK,4);
  [[196,1],[486,-1]].forEach(([x,k])=>{P(poly([[x+k*2,228],[x+38+k*2,228],[x+46-k*4,590],[x-8-k*4,590]]),BLK,4)});[[140,0],[258,0],[430,0],[548,0]].forEach(([x])=>P(box(x,400,24,186),BLK,3));P(box(130,432,166,16),BLK,3);P(box(420,432,166,16),BLK,3);P(box(328,226,64,74),BLK,4);T(X.isl,360,246,27,PAPER,1);
  C(()=>{c.moveTo(150,596);c.quadraticCurveTo(220,610,290,596);c.moveTo(430,596);c.quadraticCurveTo(500,610,570,596)},4);
  const boat=()=>P(()=>{c.moveTo(250,634);c.quadraticCurveTo(360,686,478,628);c.quadraticCurveTo(444,704,362,704);c.quadraticCurveTo(282,704,250,634)},RED,4);P(()=>{c.moveTo(336,662);c.quadraticCurveTo(338,596,360,588);c.quadraticCurveTo(388,596,392,660);c.closePath()},BLK,3);P(disc(364,574,18),BLK,3);P(poly([[334,568],[364,544],[396,568]]),BLK,2);C(ln([[386,610],[446,520]]),5);P(poly([[346,592],[380,592],[386,604],[342,604]]),RED,2);boat()},
 2(X){card('#4a5568');F(box(0,0,S,640));for(let y=34;y<640;y+=34)C(ln([[0,y],[S,y]]),3);F(box(0,640,S,80),PAPER);C(ln([[0,640],[S,640]]),9);
  at(360,310,-.035,()=>{F(box(-204,-262,408,526));P(box(-196,-254,392,510),PAPER,1);C(box(-178,-236,356,474),5,BLK);C(box(-166,-224,332,450),1.6,BLK);
   if(X.v){T(X.notice,122,-176,62,BLK,1);for(let i=0;i<5;i++)C(ln([[62-i*33,-196],[62-i*33,120-(i%3)*54]]),7,BLK);T(X.term,-122,-180,35,RED,1);T(X.mint,-38,190,31,BLK)}
   else{T('NOTICE OF',0,-176,44,BLK);T('BUYOUT',0,-118,62,BLK);for(let i=0;i<5;i++)C(ln([[-140,-56+i*32],[140-(i%3)*50,-56+i*32]]),7,BLK);T('WITHIN 6 MONTHS',-14,116,27,RED);T('Imperial Mint Co.',-46,190,24,BLK)}
   at(122,178,.1,()=>{F(box(-40,-40,80,80),RED);T('帝都',0,-16,30);T('之印',0,18,30)});
   [[-186,-246,-.7],[186,-246,.7],[-186,246,.7],[186,246,-.7]].forEach(([x,y,a])=>at(x,y,a,()=>P(box(-42,-14,84,28),RED,3)))});},
 4(X){card('#2f5d50');F(box(0,560,S,160));
  at(470,320,.11,()=>{P(box(-160,-236,320,472),BLK,5);C(ln([[122,-232],[122,232]]),3);for(let i=0;i<5;i++)C(ln([[122,-190+i*95],[158,-190+i*95]]),4);F(box(-108,-196,100,X.v?290:300),PAPER);if(X.v)T(X.ledger,-58,-142,68,BLK,1);else at(-58,-46,Math.PI/2,()=>T('LEDGER',0,0,58,BLK));at(70,160,0,()=>{F(box(-30,-30,60,60),RED);T('釘',0,2,42)})});
  P(()=>{c.moveTo(-20,730);c.lineTo(-20,560);c.quadraticCurveTo(60,530,96,486);c.quadraticCurveTo(118,426,150,438);c.quadraticCurveTo(174,452,156,500);c.quadraticCurveTo(210,474,320,470);c.quadraticCurveTo(352,472,346,494);c.quadraticCurveTo(398,492,396,518);c.quadraticCurveTo(428,526,414,552);c.quadraticCurveTo(432,576,396,590);c.quadraticCurveTo(318,626,236,690);c.lineTo(214,730);c.closePath()},BLK,5);
  [[[236,510],[342,496]],[[244,540],[392,522]],[[246,568],[408,554]]].forEach(p=>C(ln(p),3));P(poly([[-20,548],[58,518],[122,730],[-20,730]]),RED,4);coin(224,440,94);[[-.5,'a'],[0,'b'],[.5,'c']].forEach(([a])=>at(224,440,a,()=>C(ln([[0,-116],[0,-146]]),6,GOLD)))},
 6(X){card('#2b3f6b',360,360,320);for(let j=0;j<10;j++)for(let i=0;i<9;i++){const x=i*88+(j%2)*44-20,y=70+j*66;C(()=>{c.moveTo(x,y);c.quadraticCurveTo(x+20,y-10,x+40,y)},2,'rgba(239,228,204,.35)')}
  const land=[[[498,60],[560,36],[600,84],[668,102],[652,144],[590,158],[562,196],[530,176],[520,208],[492,196],[508,150],[488,112]],[[500,226],[540,222],[556,286],[538,350],[520,404],[524,450],[486,462],[470,486],[436,474],[420,500],[394,494],[376,534],[352,528],[346,490],[300,494],[244,506],[186,530],[164,508],[216,470],[288,454],[336,440],[362,400],[394,412],[404,380],[444,366],[478,316],[486,268]],[[226,540],[288,520],[316,540],[282,566],[258,590],[232,574]],[[112,520],[158,534],[178,566],[168,620],[138,664],[110,640],[114,598],[84,572],[90,536]]];
  land.forEach(p=>P(()=>{const m=p.map((q,i)=>{const n=p[(i+1)%p.length];return[(q[0]+n[0])/2,(q[1]+n[1])/2]});c.moveTo(...m[0]);for(let i=1;i<=p.length;i++){const k=i%p.length;c.quadraticCurveTo(p[k][0],p[k][1],m[k][0],m[k][1])}c.closePath()},BLK,4));
  const inside=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
  const on=[[128,552],[262,548],[246,494],[344,462],[438,438],[560,112],[478,396],[506,416],[466,440],[512,446]];
  for(let y=46;y<660;y+=17)for(let x=84;x<668;x+=17)if(land.some(p=>[[0,0],[10,0],[-10,0],[0,10],[0,-10]].every(([u,v])=>inside(x+u,y+v,p)))&&!on.some(q=>Math.hypot(q[0]-x,q[1]-y)<20))C(disc(x,y,3),1.4,'rgba(239,228,204,.55)');
  on.forEach(([x,y])=>{P(ell(x,y,12,15),RED,2.5);F(box(x-7,y-20,14,6),PAPER);F(box(x-7,y+14,14,6),PAPER)});
  P(box(36,52,262,130),PAPER,1);C(box(42,58,250,118),3,BLK);T(X.left,167,90,X.v?34:28,BLK);T('10 / 300',167,142,46,RED)},
 7(X){card('#8a6a1f');
  P(()=>{c.moveTo(196,620);c.lineTo(196,230);c.quadraticCurveTo(196,96,320,96);c.lineTo(400,96);c.quadraticCurveTo(524,96,524,230);c.lineTo(524,620);c.closePath()},BLK,5);C(()=>{c.moveTo(214,602);c.lineTo(214,234);c.quadraticCurveTo(214,114,322,114);c.lineTo(398,114);c.quadraticCurveTo(506,114,506,234);c.lineTo(506,602);c.closePath()},2.5);
  for(let j=0;j<7;j++)for(let i=0;i<6;i++)F(disc(242+i*44+(j%2)*18,206+j*46,7),PAPER);for(let i=0;i<5;i++)P(box(218+i*58,540,52,58),i===2?RED:BLK,3);
  c.save();c.setLineDash([2,15]);C(ln([[486,170],[430,140],[340,184],[388,256],[306,304],[352,372],[322,436],[360,500]]),7,RED);c.restore();coin(360,506,30);
  const bill=(x,y,a,d)=>at(x,y,a,()=>{P(box(-64,-90,128,180),d?PAPER:BLK,d?1:4);C(box(-56,-82,112,164),2.5,d?BLK:PAPER);T(X.bill,0,-54,X.v?30:28,d?BLK:PAPER);for(let i=0;i<4;i++)C(ln([[-40,-20+i*24],[40-(i%2)*22,-20+i*24]]),5,d?BLK:PAPER);if(d)at(8,26,-.2,()=>{F(disc(0,0,40),RED);T('済',0,2,48)})});
  bill(100,180,-.16,1);bill(112,392,.1,1);bill(96,596,-.08,1);bill(622,250,.14,0);bill(624,470,-.11,0);
  [[250,664],[314,678],[378,664],[444,678],[508,662]].forEach(([x,y])=>{P(ell(x,y,28,18),GOLD,3);F(box(x-5,y-5,10,10))})},
 10(X){const R=card('#c0603a');P(()=>{c.moveTo(120,452);c.quadraticCurveTo(270,400,344,236);c.lineTo(372,250);c.lineTo(396,232);c.lineTo(424,246);c.quadraticCurveTo(500,396,690,452);c.closePath()},BLK,4);
  C(()=>{c.moveTo(340,270);c.lineTo(310,340);c.moveTo(384,268);c.lineTo(384,350);c.moveTo(424,276);c.lineTo(462,350)},3);
  [[380,206,26],[408,168,34],[452,126,42],[516,92,50]].forEach(([x,y,r])=>P(disc(x,y,r),BLK,3));[[452,126,22],[516,92,28]].forEach(([x,y,r])=>C(()=>c.arc(x,y,r,3.4,5.6),2.5));
  water(450,9);
  [[0,330,130,190],[96,392,120,150],[190,430,100,110]].forEach(([x,y,w,h],i)=>{F(box(x,y,w,h));P(poly([[x-18,y+4],[x+w/2,y-46],[x+w+18,y+4]]),BLK,3);wins(x+16,y+26,2,2,w/2-8,46,w/2-26,26,i===1?1:-1)});
  const boat=(x,y,k,sail)=>{P(()=>{c.moveTo(x-80*k,y);c.quadraticCurveTo(x,y+34*k,x+86*k,y-8*k);c.quadraticCurveTo(x+64*k,y+50*k,x,y+50*k);c.quadraticCurveTo(x-60*k,y+50*k,x-80*k,y)},RED,4);if(sail){C(ln([[x,y+16*k],[x,y-150*k]]),5);P(()=>{c.moveTo(x-52*k,y-140*k);c.quadraticCurveTo(x+10*k,y-80*k,x-52*k,y-16*k);c.lineTo(x+52*k,y-16*k);c.quadraticCurveTo(x+84*k,y-80*k,x+52*k,y-140*k);c.closePath()},PAPER,1);[-1,0,1].forEach(i=>C(ln([[x+i*28*k+8*k,y-138*k],[x+i*28*k+16*k,y-18*k]]),2,BLK))}};
  boat(500,600,1.15,1);boat(206,640,.7,0)},
 11(X){card('#7a2f4f');F(disc(548,170,46),PAPER);
  P(()=>{c.moveTo(380,460);c.quadraticCurveTo(480,360,560,420);c.quadraticCurveTo(650,350,740,430);c.lineTo(740,470);c.lineTo(380,470);c.closePath()},BLK,3);water(456,9);
  F(poly([[0,430],[420,430],[370,720],[0,720]]));for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=20+i*76+(j%2)*38,y=474+j*48;if(x+52<400-j*9)C(ln([[x,y],[x+46,y]]),2)}C(ln([[0,430],[420,430],[372,710]]),4);
  [[214,430,330,116],[214,314,250,100],[214,214,170,84]].forEach(([x,y,w,h],k)=>{P(box(x-w/2,y-h,w,h),BLK,3);const n=5-k;wins(x-w/2+16,y-h+38,n,1,(w-32)/n,0,(w-32)/n-12,h-54,k===0?2:-1);roof(x,y-h+22,w+70,44)});
  P(box(190,92,48,34),RED,3);roof(214,96,96,30);F(box(211,40,6,30));
  P(poly([[160,352],[268,352],[268,392],[160,392]]),RED,3);T(X.v?'湯':'湯',214,373,36);
  [[520,566,70],[640,650,40],[470,670,34]].forEach(([x,y,r])=>{F(ell(x,y,r*1.3,r*.7));for(let k=0;k<3;k++)C(()=>{for(let a=0;a<8.5;a+=.3){const q=r*(a/8.5),b=a+k*2.1;a?c.lineTo(x+Math.cos(b)*q*1.3,y+Math.sin(b)*q*.68):c.moveTo(x,y)}},3.5,k===0?RED:PAPER)});
  [[70,120],[386,150]].forEach(([x,y])=>[0,24].forEach(d=>C(()=>{c.moveTo(x+d,y+90);c.bezierCurveTo(x+d-24,y+60,x+d+24,y+30,x+d,y)},6,BLK)))},
 13(X){const R=card('#5a3a7e');F(disc(300,170,50),PAPER);pagoda(486,452,1.05);
  P(()=>{c.moveTo(0,470);c.quadraticCurveTo(160,400,300,452);c.quadraticCurveTo(520,400,720,470);c.lineTo(720,500);c.lineTo(0,500);c.closePath()},BLK,2);water(490,8);
  F(box(0,262,210,262));roof(86,276,300,66);wins(16,312,4,2,48,92,34,62,5);C(ln([[0,396],[206,396]]),3);P(box(148,440,62,64),RED,3);T('茶',179,473,42);
  P(()=>{c.moveTo(150,610);c.quadraticCurveTo(430,430,720,560);c.lineTo(720,600);c.quadraticCurveTo(430,486,178,634);c.closePath()},BLK,4);C(()=>{c.moveTo(160,566);c.quadraticCurveTo(430,384,720,516)},9,BLK);C(()=>{c.moveTo(160,560);c.quadraticCurveTo(430,378,720,510)},3.5,RED);
  for(let i=0;i<9;i++){const t=.06+i*.112,x=(1-t)*(1-t)*160+2*t*(1-t)*430+t*t*720,y=(1-t)*(1-t)*566+2*t*(1-t)*384+t*t*516;C(ln([[x,y],[x,y+50]]),6,BLK);C(ln([[x+4,y+4],[x+4,y+44]]),1.5)}
  // 橋上撐傘的舞妓
  P(()=>{c.moveTo(398,498);c.quadraticCurveTo(398,420,416,402);c.lineTo(444,402);c.quadraticCurveTo(466,430,470,502);c.closePath()},BLK,3);P(disc(430,384,17),BLK,3);P(ell(434,366,20,12),BLK,2);P(box(404,424,56,18),RED,2);C(ln([[450,420],[450,316]]),5,BLK);P(()=>{c.moveTo(366,340);c.quadraticCurveTo(450,256,534,340);c.quadraticCurveTo(450,322,366,340)},RED,3);[-40,0,40].forEach(d=>C(ln([[450,300],[450+d,330]]),1.8));
  for(let i=0;i<9;i++){const x=560+i*20,h=150+R()*170;C(()=>{c.moveTo(x-40,0);c.quadraticCurveTo(x+6,60,x,h)},2.5,BLK);for(let k=0;k<7;k++)F(disc(x+R()*10-5,h*(.4+k*.1),4+R()*3),k%3?PAPER:RED)}F(poly([[500,0],[720,0],[720,46]]))},
 14(X){const R=card('#3f6a5a');P(poly([[60,470],[230,210],[330,350],[440,170],[700,470]]),BLK,4);P(poly([[440,170],[392,250],[424,238],[444,262],[466,236],[498,252]]),PAPER,1);P(poly([[230,210],[196,262],[222,252],[240,270],[262,254]]),PAPER,1);
  F(box(0,560,S,160));F(poly([[0,360],[130,400],[190,720],[0,720]]));F(poly([[720,340],[600,400],[540,720],[720,720]]));C(ln([[0,360],[130,400],[186,700]]),3);C(ln([[720,340],[600,400],[544,700]]),3);
  // 鐵橋
  P(box(100,434,520,24),RED,3);C(()=>{c.moveTo(150,600);c.quadraticCurveTo(360,390,570,600)},13,RED);C(()=>{c.moveTo(150,600);c.quadraticCurveTo(360,390,570,600)},2);for(let i=0;i<9;i++){const t=.06+i*.11,x=150+t*420,y=600-4*t*(1-t)*105;C(ln([[x,458],[x,y]]),6,RED)}
  [[300,1],[214,1],[128,1]].forEach(([x])=>{P(box(x,374,80,52),BLK,3);wins(x+10,384,3,1,22,0,15,20)});P(box(392,366,118,60),BLK,3);P(box(384,346,44,80),BLK,3);F(box(394,358,22,22),RED);P(box(474,332,20,36),BLK,3);F(poly([[510,426],[536,426],[510,400]]));[146,194,232,280,318,366,410,448,486].forEach(x=>P(disc(x,430,10),BLK,2.5));
  [[486,308,15],[460,282,21],[420,256,27],[366,236,33]].forEach(([x,y,r])=>P(disc(x,y,r),PAPER,1));
  for(let j=0;j<6;j++)C(()=>{c.moveTo(250+j*8,628+j*15);c.quadraticCurveTo(360,612+j*15,470-j*8,628+j*15)},3);
  const tree=(x,y,k,col)=>{F(box(x-4*k,y-10*k,8*k,40*k));[[0,-52,32],[-22,-26,27],[22,-26,27]].forEach(([a,b,r])=>P(disc(x+a*k,y+b*k,r*k),col,2))};tree(48,380,1.15,RED);tree(106,470,1,BLK);tree(40,560,1.1,RED);tree(122,640,1,RED);tree(664,372,1.15,RED);tree(612,480,1,BLK);tree(676,560,1.1,RED);tree(600,650,1,RED)},
 15(X){const R=card('#2f5878');P(poly([[150,480],[330,250],[400,330],[470,276],[640,480]]),BLK,3);P(poly([[330,250],[288,302],[318,296],[336,316],[360,290]]),PAPER,1);
  const wh=(x,y,w,h,n,l)=>{P(box(x,y,w,h),BLK,3);P(poly([[x-12,y+4],[x+w/2,y-58],[x+w+12,y+4]]),BLK,3);C(ln([[x-12,y],[x+w/2,y-62],[x+w+12,y]]),13);wins(x+18,y+26,n,3,(w-20)/n,58,(w-20)/n-18,34,l)};
  wh(-30,262,170,250,3,4);wh(128,316,130,196,2,-1);wh(464,310,130,202,2,3);wh(580,256,180,256,3,-1);
  F(poly([[0,500],[270,500],[150,720],[0,720]]),PAPER);F(poly([[720,500],[450,500],[570,720],[720,720]]),PAPER);F(poly([[270,470],[450,470],[450,500],[570,720],[150,720],[270,500]]));for(let j=0;j<7;j++)for(let i=0;i<3;i++)C(ln([[300-j*11+i*(40+j*8),520+j*28],[326-j*11+i*(42+j*8),520+j*28]]),3);
  [[112,690,1.2],[206,566,.7],[608,690,1.2],[514,566,.7]].forEach(([x,y,k])=>{C(ln([[x,y],[x,y-170*k]]),8*k,BLK);P(poly([[x-18*k,y-206*k],[x+18*k,y-206*k],[x+12*k,y-168*k],[x-12*k,y-168*k]]),RED,2.5);F(poly([[x-24*k,y-204*k],[x,y-226*k],[x+24*k,y-204*k]]))});
  P(()=>{c.moveTo(300,650);c.quadraticCurveTo(360,676,424,646);c.quadraticCurveTo(410,692,360,692);c.quadraticCurveTo(314,692,300,650)},RED,3);snow(R,90,700)},
 16(X){card('#c8662e',360,330,292);P(poly([[150,502],[322,232],[344,246],[360,230],[378,246],[398,232],[570,502]]),BLK,3);P(poly([[322,232],[344,246],[360,230],[378,246],[398,232],[428,288],[400,276],[380,304],[358,278],[336,304],[318,276],[290,290]]),PAPER,1);
  const side=m=>{const x=v=>m?S-v:v;F(poly([[x(0),60],[x(250),300],[x(250),500],[x(0),700]]));F(poly([[x(0),30],[x(280),290],[x(268),316],[x(0),110]]));C(ln([[x(0),100],[x(268),312]]),3);
   for(let i=0;i<3;i++){const a=20+i*74,k=1-i*.22,t=170+i*62;F(poly([[x(a),t],[x(a+46*k),t+38*k],[x(a+46*k),t+120*k],[x(a),t+120*k]]),(m?i===0:i===1)?RED:PAPER);C(ln([[x(a+23*k),t+16],[x(a+23*k),t+118*k]]),4,BLK);C(ln([[x(a),t+74*k],[x(a+46*k),t+78*k]]),3,BLK);
    lant(x(a+40),t+196*k+10,42*k+6,62*k+8)}};
  F(poly([[0,700],[250,500],[470,500],[720,700],[720,720],[0,720]]),PAPER);side(0);side(1);
  C(ln([[470,500],[470,150]]),9,BLK);C(ln([[430,184],[510,184]]),7,BLK);C(ln([[438,214],[502,214]]),6,BLK);[[0,60],[0,96]].forEach(([a,b])=>C(()=>{c.moveTo(0,b);c.quadraticCurveTo(260,b+130,470,184+(b>70?30:0))},2.5,BLK));C(()=>{c.moveTo(720,70);c.quadraticCurveTo(600,170,470,184)},2.5,BLK);
  man(360,664,.95)},
 17(X){card('#2b3f6b');const fw=(x,y,r,col)=>{for(let i=0;i<14;i++){const a=i/14*6.283;C(ln([[x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35],[x+Math.cos(a)*r,y+Math.sin(a)*r]]),3.5,col);F(disc(x+Math.cos(a)*r*1.16,y+Math.sin(a)*r*1.16,3.5),col)}};fw(226,130,50,PAPER);fw(520,110,62,RED);pagoda(108,470,.95);
  F(box(0,600,S,120));C(ln([[0,604],[S,604]]),3);
  // 雷門
  P(box(172,316,38,300),RED,4);P(box(510,316,38,300),RED,4);P(box(94,330,30,286),RED,3);P(box(596,330,30,286),RED,3);P(box(76,326,568,40),BLK,4);for(let i=0;i<14;i++)F(box(92+i*39,338,18,16),PAPER);roof(360,322,680,120);P(box(148,186,424,18),BLK,3);P(box(304,232,112,60),BLK,4);T(X.v?'金龍':'金龍',360,262,38);
  F(box(124,400,48,200));F(box(548,400,48,200));
  C(ln([[360,366],[360,392]]),8,BLK);P(ell(360,494,118,112),RED,4);[-.75,-.45,.45,.75].forEach(k=>C(ln([[360-118*Math.sqrt(1-k*k),494+k*112],[360+118*Math.sqrt(1-k*k),494+k*112]]),2,'rgba(23,17,13,.5)'));P(box(300,380,120,20),BLK,3);P(box(300,590,120,20),BLK,3);T(X.gate,360,494-(X.gate.length-1)*46,82,BLK,1);
  [[60,690,.8],[150,706,.7],[258,700,.62],[470,702,.66],[572,704,.75],[664,692,.82]].forEach(([x,y,k],i)=>{P(()=>{c.moveTo(x-46*k,740);c.quadraticCurveTo(x-44*k,y-70*k,x-18*k,y-78*k);c.lineTo(x+18*k,y-78*k);c.quadraticCurveTo(x+44*k,y-70*k,x+46*k,740);c.closePath()},BLK,3);P(disc(x,y-102*k,25*k),BLK,3);if(i%2)P(box(x-22*k,y-80*k,44*k,13*k),RED,2)})},
 18(X){const R=card('#1f5a4e');[[40,330,90],[120,280,80],[560,300,80],[630,250,90]].forEach(([x,y,w])=>{F(box(x,y,w,360));wins(x+12,y+20,3,4,(w-14)/3,40,(w-14)/3-9,18)});
  // 街角時計塔樓
  P(()=>{c.moveTo(220,600);c.lineTo(220,300);c.quadraticCurveTo(360,256,500,300);c.lineTo(500,600);c.closePath()},BLK,4);for(let j=0;j<4;j++){C(()=>{c.moveTo(220,344+j*60);c.quadraticCurveTo(360,304+j*60,500,344+j*60)},2.5);for(let i=0;i<6;i++){const x=236+i*44,y=352+j*60-Math.sin((i+.5)/6*Math.PI)*20;F(box(x,y,28,34),(j*6+i)%11===4?RED:PAPER);C(ln([[x+14,y],[x+14,y+34]]),2,BLK)}}
  P(box(308,150,104,132),BLK,4);P(poly([[300,152],[360,92],[420,152]]),BLK,4);F(box(357,52,6,46));F(disc(360,212,42),PAPER);C(disc(360,212,35),2.5,BLK);C(ln([[360,212],[360,184]]),6,BLK);C(ln([[360,212],[382,222]]),6,RED);F(disc(360,212,5));
  F(box(0,600,S,120));C(()=>{c.moveTo(250,720);c.lineTo(330,604);c.moveTo(470,720);c.lineTo(390,604)},4);
  // 路面電車
  P(()=>{c.moveTo(262,676);c.lineTo(262,500);c.quadraticCurveTo(262,470,292,470);c.lineTo(428,470);c.quadraticCurveTo(458,470,458,500);c.lineTo(458,676);c.closePath()},BLK,5);F(box(266,596,188,50),RED);C(ln([[266,596],[454,596]]),3);[[280,0],[334,1],[388,0]].forEach(([x])=>F(box(x,506,46,74),PAPER));P(box(306,478,108,22),PAPER,1);T(X.ginza,360,490,X.v?20:16,BLK);F(disc(360,622,15),PAPER);P(box(252,652,216,26),BLK,3);C(ln([[360,470],[330,420],[390,420]]),4,BLK);
  [[92,1],[628,1]].forEach(([x])=>{C(ln([[x,690],[x,400]]),9,BLK);C(ln([[x,690],[x,400]]),1.5);P(disc(x,388,25),PAPER,1);C(disc(x,388,25),4,BLK);C(ln([[x-24,430],[x+24,430]]),6,BLK)});
  [0,1].forEach(m=>{for(let i=0;i<8;i++){const x=m?S-i*21:i*21,h=250+R()*110-i*14,d=m?-1:1;C(()=>{c.moveTo(x,0);c.quadraticCurveTo(x+d*24,h*.5,x+d*8,h)},3,BLK);for(let k=0;k<8;k++){const y=h*(.3+k*.09);C(ln([[x+d*14,y],[x+d*14+(k%2?9:-9),y+17]]),4,BLK)}}})},
 19(X){card('#9a2f26',360,330,300);[[150,40,-.3],[560,40,.3]].forEach(([x,y,a])=>at(x<360?190:530,470,a,()=>{c.save();c.globalAlpha=.5;F(poly([[-10,0],[10,0],[60,-560],[-60,-560]]),PAPER);c.restore()}));
  gear(360,250,206,18,GOLD);
  [[46,300,46],[112,250,40],[590,246,42],[654,306,46]].forEach(([x,y,w],i)=>{P(poly([[x-w/2+6,y],[x+w/2-6,y],[x+w/2,620],[x-w/2,620]]),BLK,3);F(box(x-w/2+7,y+16,w-14,14),RED);[[0,-26,20],[18,-60,26],[44,-100,32]].forEach(([a,b,r])=>P(disc(x+a*(i<2?1:-1)*.6,y+b,r),BLK,2.5))});
  P(box(130,440,460,200),BLK,4);P(box(236,374,248,80),BLK,4);P(()=>{c.moveTo(262,374);c.bezierCurveTo(262,236,458,236,458,374);c.closePath()},BLK,4);[-50,0,50].forEach(d=>C(()=>{c.moveTo(360+d*.3,272);c.quadraticCurveTo(360+d*1.1,310,360+d*1.3,372)},2.5));P(box(340,220,40,54),BLK,3);F(poly([[334,222],[360,178],[386,222]]));F(box(357,150,6,32));
  P(poly([[224,452],[360,396],[496,452]]),BLK,4);coin(360,432,15);wins(150,478,2,2,42,74,26,48);wins(492,478,2,2,42,74,26,48);for(let i=0;i<6;i++)P(box(246+i*42,462,20,160),PAPER,1);P(box(338,520,46,110),RED,4);P(box(116,622,488,24),BLK,3);F(box(0,644,S,76));C(ln([[0,646],[S,646]]),3);T(X.mint,360,684,X.v?40:32);},
 20(X){const R=card('#c8662e',330,320,300);F(box(0,610,S,110));
  F(box(120,236,560,390));roof(400,250,700,118);P(box(206,252,388,66),BLK,4);T(X.shop,400,286,X.v?52:36);
  F(box(150,336,500,280),PAPER);
  // 店裡亮著的台子與客人
  [[226,0],[340,1],[454,2],[568,0]].forEach(([x,k])=>{P(()=>{c.moveTo(x-44,600);c.lineTo(x-44,470);c.quadraticCurveTo(x-44,430,x,430);c.quadraticCurveTo(x+44,430,x+44,470);c.lineTo(x+44,600);c.closePath()},BLK,1);for(let j=0;j<4;j++)for(let i=0;i<4;i++)F(disc(x-26+i*16+(j%2)*6,462+j*20,3.4),PAPER);F(box(x-12,556,24,26),RED)});
  [[262,0],[506,1]].forEach(([x,r])=>{P(()=>{c.moveTo(x-44,650);c.quadraticCurveTo(x-42,548,x-18,534);c.lineTo(x+18,534);c.quadraticCurveTo(x+42,548,x+44,650);c.closePath()},BLK,4);P(disc(x,508,25),BLK,4);if(r)P(box(x-24,530,48,14),RED,2)});
  for(let i=0;i<5;i++){const x=150+i*100;P(()=>{c.moveTo(x+3,336);c.lineTo(x+97,336);c.lineTo(x+92,408);c.quadraticCurveTo(x+50,420,x+8,406);c.closePath()},RED,3);if(X.open[i])T(X.open[i],x+50,372,48)}
  P(box(130,610,540,30),BLK,3);lant(92,400,90,136,X.lamp);lant(676,400,74,112,X.lamp);
  man(96,704,1.05);for(let i=0;i<4;i++)C(ln([[180+i*140,668+(i%2)*20],[250+i*140,668+(i%2)*20]]),3)}
};
const TEXT={
 zh:{v:1,guar:'保人',loan:'借據',seal:['昭和','遊技'],paid:'付清',shop:'昭和遊技場',lamp:'遊技',notice:'收購通知',term:'限期半年',mint:'帝都造幣社',ledger:'帳本',left:'還亮著的老店',bill:'帳單',noren:['博','多','屋','台'],ramen:'拉麵',isl:'嚴島',gate:'雷門',ginza:'銀座',open:['','營','業','中','']},
 cn:{v:1,guar:'保人',loan:'借据',seal:['昭和','游技'],paid:'付清',shop:'昭和游技场',lamp:'游技',notice:'收购通知',term:'限期半年',mint:'帝都造币社',ledger:'账本',left:'还亮着的老店',bill:'账单',noren:['博','多','屋','台'],ramen:'拉面',isl:'严岛',gate:'雷门',ginza:'银座',open:['','营','业','中','']},
 ja:{v:1,guar:'保証人',loan:'借用書',seal:['昭和','遊技'],paid:'完済',shop:'昭和遊技場',lamp:'遊技',notice:'買収通知',term:'期限半年',mint:'帝都造幣社',ledger:'帳面',left:'灯の残る老舗',bill:'請求書',noren:['博','多','屋','台'],ramen:'拉麺',isl:'厳島',gate:'雷門',ginza:'銀座',open:['','営','業','中','']},
 en:{v:0,guar:'GUARANTOR',loan:'I.O.U.',seal:['昭和','遊技'],paid:'PAID',shop:'SHOWA PARLOR',lamp:'遊技',mint:'IMPERIAL MINT',left:'Still open',bill:'BILL',noren:['HA','KA','TA','★'],ramen:'拉麺',isl:'嚴島',gate:'雷門',ginza:'GINZA',open:['O','P','E','N','']}
};
// 滿版：把畫最上面、最下面那一排顏色往外延伸（紙底、牆、地面、水面接著長），畫本身不放大也不裁切
const grow=(y,from,to,flat)=>{if(to-from<1)return;const d=c.getImageData(0,Math.round(y),S,1).data,near=(i,h)=>[1,3,5].every((k,j)=>Math.abs(d[i+j]-parseInt(h.slice(k,k+2),16))<26);
 if(flat){const m={};let best='',b=0;for(let i=0;i<S*4;i+=4){const k=`rgb(${d[i]},${d[i+1]},${d[i+2]})`;m[k]=(m[k]||0)+1;if(m[k]>b){b=m[k];best=k}}c.fillStyle=best;c.fillRect(0,from,S,to-from);return}
 for(let x=0;x<S;){const i=x*4,col=near(i,PAPER)?PAPER:near(i,BLK)?BLK:`rgb(${d[i]},${d[i+1]},${d[i+2]})`;let e=x+1;while(e<S&&(col===PAPER?near(e*4,PAPER):col===BLK?near(e*4,BLK):Math.abs(d[e*4]-d[i])+Math.abs(d[e*4+1]-d[i+1])+Math.abs(d[e*4+2]-d[i+2])<12))e++;c.fillStyle=col;c.fillRect(x,from,e-x,to-from);x=e}};
// 邊緣有人影或紙張的畫，下面只接地面（不把人拉長）；上緣被切到的樹、木牆另外補畫
const FLATDOWN=[8,17,23,24],ABOVE={
 2:top=>{for(let y=0;y>-top;y-=34)C(ln([[0,y],[S,y]]),3)},
 13:()=>{[[528,-2,30],[572,-26,48],[640,-52,72],[712,-70,84]].forEach(([x,y,r])=>F(disc(x,y,r)));F(box(520,-30,200,34));for(let i=0;i<26;i++)F(disc(530+(i*67)%186,-4-(i*41)%96*(.3+((i*67)%186)/266),4+i%3),i%3?PAPER:RED)}};
// full＝{top 畫的上面還有多高, h 整張多高}，單位跟畫一樣（寬 720）；不給就是原本的正方形
window.drawStoryScene=function(canvas,n,lang,note,full){
 const dim=n>=30&&n<40,base=dim?n-20:n,fn=SCENES[base];if(!canvas||!fn)return false;
 const top=full?Math.round(full.top):0,H=full?Math.round(full.h):S;canvas.width=S;canvas.height=H;
 const X=TEXT[lang==='zh-Hans'?'cn':lang==='ja'?'ja':lang==='en'?'en':'zh'],face=lang==='zh-Hans'?'Noto Serif SC':'Noto Serif TC';
 const paint=()=>{c=canvas.getContext('2d');font=face;c.save();c.clearRect(0,0,S,H);c.translate(0,top);const red=RED;if(dim)RED='#77705f';fn(X,note);RED=red;c.restore();if(full){if(top>0){grow(top+3,0,top+1,base===13);if(ABOVE[base]){c.save();c.translate(0,top);if(dim)RED='#77705f';ABOVE[base](top);RED=red;c.restore()}}if(H>top+S)grow(top+S-4,top+S-1,H,FLATDOWN.includes(base))}else C(box(5,5,S-10,S-10),5,BLK)};
 paint();
 // 網頁字型是分塊下載的：等這張畫用到的字都到了再補畫一次，免得同一行字粗細不一
 if(document.fonts&&document.fonts.load){const chars=[...new Set(Object.values(X).flat().filter(v=>typeof v==='string').join('')+(note||'')+'開元通寶釘帝都之印済茶湯金龍0123456789/NOTICEFBUYWHMSmperial.ldgbaton')].join('');
  document.fonts.load(`900 40px "${face}"`,chars).then(l=>{if(l.length)paint()}).catch(()=>{})}
 return true};
})();
