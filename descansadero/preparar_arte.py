import cv2,numpy as np
W,H=640,360
L=lambda n:cv2.resize(cv2.imread('originales/'+n+'.png'),(W,H),interpolation=cv2.INTER_AREA)
a,b,c=L('aldea'),L('pueblo'),L('ciudad')
# sails out (redrawn by code)
m=np.zeros((H,W),np.uint8)
for x,y in((409,158),(451,159)):
    for ang in(40,130,220,310):
        t=np.deg2rad(ang);cv2.line(m,(x,y),(int(x+13*np.cos(t)),int(y+13*np.sin(t))),255,4)
a,b,c=[cv2.inpaint(i,m,3,cv2.INPAINT_TELEA) for i in(a,b,c)]
# sky mask by grabCut around a hand ridge
R=[(0,141),(60,129),(110,137),(147,115),(175,117),(205,108),(235,89),(260,90),(285,95),(340,103),(349,100),(349,84),(365,84),(367,58),(378,58),(385,64),(395,78),(403,73),(410,67),(417,67),(418,84),(428,85),(430,95),(443,108),(470,108),(500,107),(520,118),(533,130),(590,121),(640,130)]
r=np.interp(range(W),[p[0] for p in R],[p[1] for p in R])
g=np.zeros((H,W),np.uint8)
for x in range(W):
    g[:int(r[x])-9,x]=1;g[int(r[x])-9:int(r[x]),x]=3;g[int(r[x]):int(r[x])+9,x]=2;g[int(r[x])+9:,x]=0
bg,fg=np.zeros((1,65)),np.zeros((1,65));cv2.grabCut(a,g,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
sky=((g==1)|(g==3)).astype(np.uint8)*255
n,lab,st,_=cv2.connectedComponentsWithStats(sky);sky=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)*255
# clean sky strip, filled across the castle row by row
SH=146;s=a[:SH].astype(float).copy()
for y in range(SH):
    ok=np.where(cv2.erode(sky,np.ones((3,3)))[y]>0)[0]
    if len(ok)<2:s[y]=s[y-1];continue
    bad=np.setdiff1d(np.arange(W),ok)
    for k in range(3):s[y,bad,k]=np.interp(bad,ok,s[y,ok,k])
cv2.imwrite('arte/cielo.webp',s.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
land=np.dstack([a,255-sky]);cv2.imwrite('arte/base.webp',land,[cv2.IMWRITE_WEBP_QUALITY,93])
def capa(p,q,name,start):
    d=cv2.absdiff(p,q).max(2);k=(d>26).astype(np.uint8)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5)));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3)));k[265:]=0;k[:95]=0
    n,lb,st,_=cv2.connectedComponentsWithStats(k)
    for i in range(1,n):
        if st[i,4]<40:k[lb==i]=0
    k=cv2.dilate(k,np.ones((3,3)));h=cv2.cvtColor(q,cv2.COLOR_BGR2HSV)
    roof=((h[...,0]<13)&(h[...,1]>105)&(h[...,2]>105)&(h[...,2]<215)&(k>0)).astype(np.uint8)
    roof=cv2.morphologyEx(roof,cv2.MORPH_OPEN,np.ones((2,3)));n,lb,st,ce=cv2.connectedComponentsWithStats(roof)
    seeds=[(ce[i][0],ce[i][1]) for i in range(1,n) if st[i,4]>=14]
    seeds.sort(key=lambda p:np.hypot(p[0]-340,(p[1]-225)*1.3));print(name,'casas',len(seeds),'px',int(k.sum()))
    yy,xx=np.mgrid[:H,:W];best=np.full((H,W),1e9);idx=np.zeros((H,W),np.uint8)
    for i,(x,y) in enumerate(seeds[:250]):
        dy=yy-y;D=np.abs(xx-x)+np.where(dy>0,dy*.8,-dy*2.2);w=D<best;best[w]=D[w];idx[w]=i+1
    idx[k==0]=0;out=np.dstack([q,(k*255)]);cv2.imwrite('arte/'+name+'.webp',out,[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite('arte/'+name+'_id.png',idx);return len(seeds[:250])
n1=capa(a,b,'capa1',0);n2=capa(b,c,'capa2',n1);print('N1',n1,'N2',n2)
