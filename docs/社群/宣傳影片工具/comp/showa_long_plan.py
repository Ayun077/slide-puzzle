# 加長版：點唱機那一幕配樂真的跟著換歌
G0='D:/bf-master/prototypes/83-pinball-mint/';B=60/116.15;B2=60/126.05;BA=60/119.97;TJ=82*B;TD=TJ+8;T2=TD+24*BA;TE=T2+14*B2;DUR=TE+8*B2
S=lambda bpm,ph,n=32:ph+n*60/bpm
music=[(G0+'bgm_parlour_funk.mp3',.087+B*32,0,TJ+1.2),(G0+'bgm_neon_citypop.mp3',S(109.98,.134),TJ+1.2,TJ+2.8),(G0+'bgm_kyoto_matsuri.mp3',S(123.7,.087),TJ+2.8,TJ+4.4),(G0+'bgm_ginza_bossa.mp3',S(105.4,.037),TJ+4.4,TJ+6),(G0+'bgm_asakusa_swing.mp3',S(119.97,.05),TJ+6,T2),(G0+'bgm_teito_boss.mp3',.453+B2*32,T2,DUR)]
J=7.42-6*B
clips=[(f,s,a,l,v) for f,s,a,l,v in[('show/a.f32',.25,12*B,5*B,1.3),('more/nudge.f32',1.35,17*B,3*B,1.4),('show/b.f32',.3,20*B,4.5*B,1.3),('show/b.f32',4.95,24.5*B,4.5*B,1.3),('show/c.f32',J,29*B,9*B,1.3),('show/e.f32',.45,38*B,3.5*B,1.3),('more/gear.f32',.2,68*B,5*B,1.3),('more/marble.f32',.25,73*B,6*B,1.3),('more/soul.f32',.2,79*B,3*B,1.3),('more/quest.f32',.15,TD,6*BA,1.3),('more/daily.f32',0,TD+6*BA,5*BA,1.2),('more/weekly.f32',0,TD+11*BA,5*BA,1.2),('more/endless.f32',2.2,TD+16*BA,8*BA,1.3),('g2/g.f32',1.9,T2,8*B2,1.3),('g2/g.f32',5.5,T2+8*B2,6*B2,1.3)]]
hits=[(3*B,'stamp',1.4),(6*B,'stamp',1.4),(9*B,'boom',1.5),(9*B,'bell',1),(10*B,'stamp',1.8)]+[(x*B,'stamp',.9) for x in(12,17,20,24.5,29,38,41.5,64.5,68,73,79,82)]+[(35*B,'boom',1.6),(35*B,'bell',1)]
hits+=[(41.5*B+.08+i*B/4,'pop',.7) for i in range(21)]+[(47*B,'stamp',1.4),(47*B,'bell',.7)]+[((48+i*1.5)*B,'paper',1.5) for i in range(6)]+[((57+i*.75)*B,'stamp',1) for i in range(10)]
hits+=[(TJ+x,'tick',1.6) for x in(1.2,2.8,4.4,6)]+[(TD+x*BA,'stamp',.9) for x in(0,6,11,16)]+[(T2-1.3,'riser',1),(T2,'boom',1.7),(T2+8*B2,'stamp',1.3),(TE,'boom',1.6),(TE,'bell',1.2),(TE+2*B2,'stamp',2)]
