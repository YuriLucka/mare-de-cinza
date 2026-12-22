import{H}from'../../src/arte/pixel.js';
export const G={arma:'arpao',coat:'oil',hat:'sueste',boot:'wood',lamp:'bronze'};
function held(b){const w=G.arma;if(w=='gancho'){b.line(-9,-6,-9,-19,1,'stone',2);b.line(-9,-20,-13,-22,1,'stone',2);b.line(-13,-22,-14,-17,1,'bone',1);return}
 b.line(-9,-1,-8,-34,w=='arpao'?1:2,'wood',1.4);
 if(w=='arpao'){b.poly([[-10,-32],[-8,-41],[-6,-32]],'bone',.8);b.p(-11,-31,'bone',.6);b.p(-5,-31,'bone',.6)}
 if(w=='remo'){b.poly([[-11,-27],[-11,-41],[-8,-44],[-5,-41],[-5,-27]],'wood',1.5);for(let y=-40;y<-27;y+=2)b.p(-12,y,'bone',1.5)}
 if(w=='croque'){b.line(-8,-34,-8,-39,1,'bronze',2);b.line(-8,-39,-4,-38,1,'bronze',2);b.rect(-9,-36,3,3,'ember')}
 if(w=='matraca'){b.rect(-13,-42,9,13,'wood',1.5);b.rect(-13,-39,9,1,'rust',1.5);b.rect(-13,-32,9,1,'rust',1.5)}
 if(w=='ancora'){b.line(-16,-29,-8,-36,3,'rust',.6);b.line(0,-29,-8,-36,3,'rust',.2);b.line(-13,-22,-4,-22,2,'rust',.5);b.ell(-8,-37,2,2,'rust',1)}}
function hat(b,u){if(G.hat=='elmo'){b.ell(0,-23+u,7,7,'bronze',.5);b.ell(3,-23+u,3,3,'ink');b.ell(3,-23+u,2,2,'water',1.2);b.rect(-7,-18+u,14,2,'bronze',1);return}
 if(G.hat=='capuz'){b.ell(-1,-24+u,6,6,'cloth',.7);b.rect(1,-24+u,5,6,'ink');b.rect(2,-21+u,4,4,'bone',.5);b.p(4,-23+u,'bone',1);return}
 b.ell(0,-26+u,5,3.5,'oil',.3);b.line(-9,-23+u,-4,-25+u,2,'oil',-.5);b.line(-5,-25+u,7,-25+u,1,'oil',1.2);b.line(-4,-26+u,4,-26+u,1,'rust',.4);b.p(-1,-28+u,'oil',1.8);b.p(0,-29+u,'oil',1.8)}
function lamp(b,x,y,f=1){b.rect(x-2,y-4,5,1,G.lamp,1);b.rect(x-2,y+3,5,1,G.lamp,1);b.p(x,y-5,G.lamp,1);b.rect(x-1,y-3,3,6,f>.3?'fire':'ember');b.rect(x,y-1,1,3,'hot');b.rect(x-2,y-3,1,6,G.lamp);b.rect(x+2,y-3,1,6,G.lamp)}
export function keeper(b,pose='idle',f=1,t=0){const u=pose=='idle'?Math.round(Math.sin(t*2)*.5):0;
 const w=G.passo?Math.sin(G.passo)*2:0;b.rect(-5+w,-4-Math.max(0,w),4,4,G.boot,.4);b.rect(2-w,-4-Math.max(0,-w),4,4,G.boot,0);
 if(pose=='idle')held(b);
 b.poly([[-7,-4],[8,-4],[5,-19],[-5,-19]],G.coat,(x,y)=>(x>3?-1:x<-3?.5:0)+(y>-7?-.5:0));
 for(let x=-6;x<8;x++)if(x%3)b.p(x,-5,G.coat,-1.3);b.rect(3,-9,3,3,G.coat,-.2);b.rect(3,-9,3,1,G.coat,-1.6);b.p(-4,-7,'rust',1);b.p(-3,-8,'rust',.6);b.line(1,-17,1,-5,1,G.coat,-1.5);b.p(-1,-14,G.lamp,2);b.p(-1,-10,'bronze',2);b.line(-5,-10,6,-10,1,'wood',0);
 b.rect(-5,-20+u,10,3,'rust',.5);b.line(-5,-18,-8,-12,2,'rust',0);
 b.ell(1,-22+u,4,3.6,'bone',-.2);b.rect(0,-21+u,5,4,'bone',.8);b.p(3,-23+u,'ink');b.p(1,-18+u,'bone',-.4);b.p(3,-18+u,'bone',-.8);b.p(5,-21+u,'flesh',2);{const v=Math.sin(t*3+G.passo);b.line(-6,-17,-9,-15+v,2,'rust',.9)}
 if(G.coat=='cloth')for(let y=-17;y<-5;y+=3)for(let x=-4;x<6;x+=3)b.p(x+(y&1),y,'bone',0);
 if(G.coat=='stone')for(const[x,y]of[[-4,-8],[3,-14],[4,-7],[-2,-16]])b.ell(x,y,1,1,'bone',.4);
 hat(b,u);
 if(pose=='idle'){b.line(-5,-17,-8,-12,3,G.coat,.2);b.line(5,-17,10,-14,3,G.coat,.3);lamp(b,12,-8,f)}
 else{const c=pose=='cinto';if(!c)b.line(-4,-17,-10,-15,3,G.coat,.1);else if(G.solto)b.line(-4,-17,-7,-11,3,G.coat,.1);lamp(b,c?-8:-12,c?-5:-9,f);if(c||pose=='bare')return;b.line(4,-16,11,-14,3,G.coat,.5);
  if(pose=='thrust'){b.line(2,-14,32,-14,1,'wood',1.8);b.poly([[31,-17],[41,-14],[31,-11]],'bone',1)}
  else{const s=Math.sin(t*2)*2;b.line(8,-14,18,-15,1,'wood',1.6);b.chain([[18,-15],[28,-24+s],[40,-23+s],[51,-13]]);b.poly([[50,-16],[61,-10],[51,-9]],'bone',1)}}}
export function redeiro(b,t=0,pose='',k=0){const s=Math.sin(t*1.7);
 b.line(-4,-9,-6,0,3,'flesh',-.6);b.line(4,-9,6,0,3,'flesh',-.3);
 b.poly([[-9,-5],[9,-6],[11,-20],[4,-27],[-7,-25],[-12,-15]],'cloth',(x,y)=>-x*.05-(y+16)*.07);
 for(let y=-25;y<-4;y++)for(let x=-12;x<12;x++)if(((x+y+80)%5==0||(x-y+80)%5==0)&&b.m[(y+Math.round(b.oy))*b.w+x+Math.round(b.ox)])b.p(x,y,'bone',-.7);
 for(let i=-8;i<9;i+=4){b.line(i,-5,i+H(i+9)*2-1,-1,1,'bone',-1);}
 for(const[x,y,r]of[[-9,-25,4],[-3,-28,4],[-11,-19,3],[-7,-30,3],[-13,-24,3]]){b.ell(x,y+s*.4,r,r,'bone',-.3);b.rect(x-1,y-1+s*.4,2,2,'ink')}
 b.p(-13,-23,'eye');b.p(-12,-23,'eye');b.p(-12,-22,'eye');for(const[x,y]of[[-5,-9],[2,-12],[7,-8]]){b.ell(x,y,1.8,1.8,'rust',1);b.p(x,y-1,'rust',2.4)}for(let i=0;i<3;i++)b.line(5,-22+i*3,10-i*.5,-20+i*3,1,'flesh',.5);{const g=Math.sin(t*2.3);b.line(9,-12,12+g,-6,1,'bone',-.6);b.p(11+g,-5,'stone',2);b.p(10+g,-6,'stone',2)}
 // o braço da frente conta o golpe: sobe na preparação, varre no ataque
 if(pose=='prepara'){const u=Math.min(1,k*2.2),x=-15+u*3,y=-14-u*19;b.line(-8,-19,x,y,3,'flesh',.5);b.line(x,y,x-5+u*3,y-8*u+6*(1-u),2,'flesh',.4);for(const q of[-4,-1,2])b.line(x-4+q,y-9*u+5,x-6+q*1.8,y-15*u+7,1,k>.6?'fire':'rust',1.6);if(k>.6)b.rect(-14,-24,3,2,'hot')}
 else if(pose=='golpe'){b.line(-8,-18,-20,-12,3,'flesh',.6);b.line(-20,-12,-27,-5,2,'flesh',.5);for(const q of[-4,-1,2])b.line(-27,-5,-31+q,1,1,'rust',2);for(let a=2.4;a<4.1;a+=.05)if(H(a*50|0)>.35)b.p(-8+Math.cos(a)*25,-14+Math.sin(a)*22,'bone',1.6)}
 else{b.line(-8,-18,-17,-13+s,3,'flesh',.2);b.line(-17,-13+s,-20,-5+s,2,'flesh',0);for(const k of[-4,-1,2])b.line(-20,-5+s,-20+k,1+s,1,'rust',1)}
 b.line(8,-17,15,-9,3,'flesh',-.4);b.line(15,-9,14,-2,2,'flesh',-.5);for(const k of[-2,1,4])b.line(14,-3,14+k,1,1,'rust',.4)}
// moreia de lodo; abre: boca, de 0 a 1; a cabeça fica à esquerda
export function moreia(b,t=0,abre=0,estica=0){for(const[x,k]of[[-8,-3],[-3,2],[11,-2],[16,3]]){const w=Math.sin(t*2+x)*1.5;b.line(x,-8,x+k+w,-4,2,'flesh',-.5);b.line(x+k+w,-4,x+k-2+w,0,2,'flesh',-.8)}
 const onda=1-estica*.8;for(let i=40;i>=0;i--){const x=-14+i*(1+estica*.15),y=-11-Math.sin(i*.17+t)*2.5*onda-(i>30?(i-30)*.8*onda:0),r=i>26?Math.max(1,5-(i-26)*.3):i<6?4.6:5.2;b.ell(x,y,r*.7,r,'flesh',-.4+(i%7<2?-.5:0),1.3);if(i%4==0)b.line(x,y-r-2,x+1,y-r,1,'rust',.7);if(i%6==2&&i<30)b.p(x,y+2,'eye',1)}
 const y=-11-Math.sin(t)*2.5*onda,a=abre*3;b.ell(-17,y,4,6+a*.6,'rust',.2);b.ell(-18,y,3,4.5+a*.7,'ink');for(const[q,w]of[[-18,-5],[-20,-2],[-20,2],[-18,4],[-15,-3],[-15,2]])b.p(q,y+w+Math.sign(w)*a*.5,'bone',2);b.p(-10,y-3,'eye');b.p(-9,y-3,'eye')}
const arm=(b,x,y)=>{b.line(4,-16,x,y,3,G.coat,.5);b.ell(x,y,1.5,1.5,'bone',.6)};
// ponto a distância d da mão, na direção a, com desvio lateral o
const at=(x,y,a)=>(d,o=0)=>[x+Math.cos(a)*d-Math.sin(a)*o,y+Math.sin(a)*d+Math.cos(a)*o];
const hook=(b,x,y,a)=>{const q=at(x,y,a);b.line(...q(-3),...q(2),2,'wood',1.4);b.line(...q(2),...q(11),1,'stone',2);b.line(...q(11),...q(14,4),1,'stone',2);b.line(...q(14,4),...q(10,7),1,'bone',2)};
function coat(b,m){b.poly([[-4,-8],[4,-8],[7,8],[-7,8]],m,x=>1-Math.abs(x+2)*.2);b.line(-5,-6,-8,3,3,m,.8);b.line(5,-6,8,3,3,m,.2);b.line(0,-6,0,8,1,m,-1);b.rect(-3,-8,6,2,'rust',1)}
export const colete=b=>{coat(b,'cloth');for(let i=-5;i<6;i+=3)for(let j=-5;j<7;j+=3)b.p(i,j,'bone',1)};
export const frasco=b=>{b.ell(0,-4,4,4,'bronze',.8);b.rect(-1,-11,3,4,'bronze',.6);b.rect(-1,-12,3,2,'wood',1.5);b.rect(-2,-5,5,2,'rust',1.4)};
export const arca=o=>b=>{if(o){b.poly([[-21,-19],[21,-19],[18,-33],[-18,-33]],'wood',(x,y)=>.3+(y%5==0?-1:0));b.rect(-20,-20,41,5,'ink')}
 b.rect(-21,-16,43,16,'wood',.3);for(let y=-12;y<0;y+=5)b.rect(-21,y,43,1,'wood',-1.2);
 if(!o){b.poly([[-21,-16],[22,-16],[18,-27],[-17,-27]],'wood',(x,y)=>1-(y+27)*.09);b.rect(-21,-17,43,2,'ink')}
 for(const x of[-16,12])b.rect(x,o?-16:-26,4,o?16:26,'rust',.5);if(!o){b.rect(-3,-19,7,8,'bronze',1);b.rect(0,-16,1,3,'ink')}};
// arma em uso; f é o faroleiro da simulação
export function arma(b,f){const g=f.golpe,tr=f.estado=='troca',ataca=f.estado=='ataque'&&g,fase=(a,d)=>ataca?Math.max(0,Math.min(1,(f.t-a)/d)):0;
 const ini=ataca?fase(0,g.prepara):0,act=ataca?fase(g.prepara,g.ativo):0,vol=ataca?fase(g.prepara+g.ativo,g.volta):0,giro=-2.2+Math.min(1,f.t/.14)*2.4;
 if(tr&&g&&f.t>.06)for(let a=-1.8;a<giro;a+=.05)for(const k of[0,2,4])if(H(a*40|0,k)>.3)b.p(9+Math.cos(a)*(34-k),-15+Math.sin(a)*(34-k),k?'fire':'hot');
 if(f.arma=='arpao'){
  if(tr){const q=at(9,-15,giro);arm(b,9,-15);b.line(...q(-8),...q(24),1,'wood',1.8);b.poly([q(23,-3),q(33,0),q(23,3)],'bone',1.2);return}
  if(f.forma){const e=f.corrente;arm(b,11,-14);b.line(8,-14,17,-14,1,'wood',1.6);
   if(e>1){b.chain([[17,-14],[17+e/2,-15-Math.sin(f.t*20)*2],[18+e,-14]],'bone');b.poly([[17+e,-17],[26+e,-14],[17+e,-11]],'bone',1)}
   else if(ataca&&ini<1){const q=at(11,-14,f.t*22);b.chain([[17,-14],q(13)],'bone');b.ell(...q(14),2,2,'bone',1)}
   else{b.chain([[17,-14],[19,-7],[17,-2]],'bone');b.poly([[15,-3],[20,-3],[17,4]],'bone',1)}return}
  const e=-ini*6+act*22-vol*16;arm(b,10+e*.4,-14);b.line(2+e,-14,30+e,-14,1,'wood',1.8);b.poly([[29+e,-17],[39+e,-14],[29+e,-11]],'bone',1);return}
 if(f.forma||tr){const a=tr?giro*2:ataca?f.t*26:.5;b.line(-4,-16,6,-12,3,G.coat,.1);arm(b,9,-15);hook(b,10,-15,a);hook(b,10,-15,a+Math.PI);return}
 const e=act*12*(1-vol)-ini*2*(1-act),par=f.seq%2;b.line(-4,-16,8+(par?0:e),-11,3,G.coat,.1);hook(b,9+(par?0:e),-11,-.2);arm(b,9+(par?e:0),-16);hook(b,10+(par?e:0),-16,-.3)}
// mao: ponta do braço que segura a corrente; racha: segunda fase; arde: dobrando o próprio sino
export function sineira(b,t=0,mao=[43,-84],racha=false,arde=false){const s=Math.sin(t)*1.5;
 // mãos sob a borda
 for(let i=-6;i<7;i++)b.line(i*5,-9,i*5.6+Math.sin(t*2+i),0,2,'flesh',-.5);
 const W=y=>{const k=(y+72)/66;return 15+k*9+Math.pow(Math.max(0,k),4)*18};
 for(let y=-76;y<=-7;y++){const w=y<-72?11+(y+76):W(y);for(let x=-Math.round(w);x<=w;x++){const n=x/w;let q=.55-Math.abs(n+.35)*1.5;if([-66,-64,-30,-28,-13].includes(y))q+=1.1;if([-65,-29,-12].includes(y))q-=1.1;if(y>-10)q-=.8;if(H(x,y>>2,3)>.93)q-=.8;b.p(x,y,'bronze',q)}}
 for(let i=-3;i<4;i++){b.ell(i*7,-47,2,5,'bronze',-.9);b.p(i*7,-51,'bronze',1.5)}
 const c=arde?'hot':racha?'fire':'ink',e=racha?'ember':'ink';b.line(8,-7,5,-18,2,c);b.line(5,-18,11,-26,racha?2:1,c);b.line(11,-26,8,-38,1,e);b.line(5,-18,1,-23,1,e);
 if(racha){b.line(8,-38,13,-50,1,e);b.line(1,-23,-6,-30,1,e);b.line(-6,-30,-4,-40,1,e)}
 // tronco, braços
 b.poly([[-9,-74],[9,-74],[7,-96],[-8,-96]],'cloth',x=>-x*.08);for(let y=-92;y<-76;y+=4)b.line(-5,y,5,y+1,1,'bone',-.6);
 b.line(-8,-93,-27,-84+s,4,'flesh',.1);b.line(-27,-84+s,-37,-60+s,3,'flesh',0);for(const k of[-5,-2,1,4])b.line(-37,-60+s,-38+k,-50+s+Math.abs(k),1,'flesh',.6);
 const[mx,my]=mao,ex=mx*.62+4,ey=Math.min(-92,my-14);b.line(8,-93,ex,ey,4,'flesh',-.1);b.line(ex,ey,mx,my,3,'flesh',0);b.ell(mx,my+1,3,3,'flesh',.3);
 // cabeça e véu de algas
 b.ell(-2,-103+s*.5,7,8,'bone',-.5);b.ell(-4,-99+s*.5,3,4,'ink');
 for(let i=0;i<17;i++){const x=-11+i*1.3,e=-84+H(i,5)*22;let px=x*.8,py=-110+Math.abs(x+1)*.6;for(let y=py;y<e;y+=2){const nx=x*(1+(y+110)*.012)+Math.sin(y*.2+t+i)*1.2;if(i<5||i>8||y<-106)b.line(px,py,nx,y,1,i%3?'cloth':'water',i%3?.2:.4);px=nx;py=y}}
 for(let i=-2;i<3;i++){b.line(i*4-1,-111,i*5-1,-118+Math.abs(i)*2,1,'bronze',1.2)}b.line(-10,-111,8,-111,2,'bronze',.8)}

export const badalo=b=>{b.ell(0,-8,8,9,'rust',.1);b.rect(-3,-18,6,3,'stone',1)};
export const cavalete=d=>b=>{b.line(-12,0,-9,-38,3,'wood',.3);b.line(12,0,9,-38,3,'wood',0);b.line(-13,-39,13,-39,3,'wood',.8);b.poly([[-8+d,-12],[8+d,-12],[5+d*.5,-18],[4,-32],[-4,-32],[-5+d*.5,-18]],'bronze',x=>.8-Math.abs(x+2)*.3);b.ell(-d,-10,2,2,'rust',.6)};

// farol de rua: ponto de retorno
export function farolete(b,aceso,t=0){b.rect(-13,-5,27,6,'stone',.8);b.rect(-10,-10,21,5,'stone',.3);b.rect(-10,-10,21,1,'stone',1.3);
 b.poly([[-6,-10],[6,-10],[4,-40],[-4,-40]],'stone',(x,y)=>.5-x*.16+((y+60)%7==0?-1:0));
 b.poly([[-4,-12],[-4,-22],[0,-25],[4,-22],[4,-12]],'ink');b.rect(-9,-43,19,3,'bronze',1);
 b.rect(-7,-60,15,17,aceso?'ember':'ink');if(aceso){const s=Math.round(Math.sin(t*8));b.ell(0,-50,5,6,'fire');b.ell(s*.5,-49,2,4,'hot');b.p(s,-57,'fire')}
 for(const x of[-8,-3,3,8])b.rect(x,-60,1,17,'bronze',.8);b.line(-9,-51,9,-51,1,'bronze',.5);
 b.poly([[-11,-60],[11,-60],[5,-67],[-5,-67]],'rust',x=>.6-x*.1);b.line(0,-74,0,-67,1,'rust',1);b.line(-4,-72,4,-72,1,'bronze',1);
 b.line(9,-41,15,-38,1,'bronze',1);b.chain([[15,-38],[15,-30]],'bone');b.rect(13,-30,5,3,'bronze',1)}
