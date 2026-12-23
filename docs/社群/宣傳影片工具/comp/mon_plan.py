M='D:/bf-master/prototypes/31-monster-claims-cards/music/';B=60/99.9;B2=60/109.95;T2=45*B;DUR=T2+21*B2
music=[(M+'paper.mp3',.296,0,T2),(M+'tense.mp3',.401+B2*4*0,T2,DUR)]
clips=[('mon/%s.f32'%k,s,a*B,l*B,1.6) for k,s,a,l in[('a',.55,14,5),('b',.35,19,4),('c',.35,27,4),('d',.45,31,4),('e',.1,35,4)]]
hits=[(x*B,'paper',1.4) for x in(1.6,3.2,5,6.5,7.5,8.5)]+[(x*B+.05,'stamp',.9) for x in(0,1.6,3.2,5,6.5,7.5,8.5)]+[(11*B,'boom',1.5),(11*B,'stamp',1.6),(12*B,'stamp',1.6)]
hits+=[(x*B,'whoosh',.7) for x in(14,19,27,31,35)]+[(x*B+.1,'stamp',1.5) for x in(23,24.25,25.5)]+[((39+i)*B,'pop',1.3) for i in range(6)]+[(T2-1.3,'riser',1.2),(T2,'boom',1.8),(T2,'stamp',1.2)]
hits+=[(T2+(4+k*2)*B2,'paper',1.4) for k in range(3)]+[(T2+(4.9+k*2)*B2+.05,'stamp',1.5) for k in range(3)]+[(T2+(10+i*.62)*B2+.1,'stamp',1.1) for i in range(6)]+[(T2+14.5*B2,'boom',1.6),(T2+14.5*B2,'bell',1.2),(T2+16.5*B2,'stamp',2)]
