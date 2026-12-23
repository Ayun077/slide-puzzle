G0='D:/bf-master/prototypes/83-pinball-mint/';B=60/116.15;B2=60/126.05;T2=53*B;TE=T2+12*B2;DUR=T2+20*B2
music=[(G0+'bgm_parlour_funk.mp3',.087+B*32,0,T2),(G0+'bgm_teito_boss.mp3',.453+B2*32,T2,DUR)]
J=7.42-6*B
clips=[('show/%s.f32'%k,s,a,l,1.3) for k,s,a,l in[('a',.25,12*B,6*B),('b',.3,18*B,4.5*B),('b',4.95,22.5*B,4.5*B),('c',J,27*B,9*B),('e',.45,36*B,3.5*B),('g',1.2,T2,8*B2),('g',7.3,T2+8*B2,4*B2)]]
hits=[(3*B,'stamp',1.4),(6*B,'stamp',1.4),(9*B,'boom',1.5),(9*B,'bell',1),(10*B,'stamp',1.8)]+[(x*B,'stamp',.9) for x in(12,18,22.5,27,36)]+[(33*B,'boom',1.6),(33*B,'bell',1)]
hits+=[((39.5+i*1.5)*B,'paper',1.5) for i in range(4)]+[((45.5+i*.75)*B,'stamp',1) for i in range(10)]+[(T2-1.3,'riser',1),(T2,'boom',1.7),(T2+8*B2,'stamp',1.3),(TE,'boom',1.6),(TE,'bell',1.2),(TE+2*B2,'stamp',2)]
