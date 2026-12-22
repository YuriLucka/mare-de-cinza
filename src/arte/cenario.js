import{Buf,H}from'./pixel.js';
function cobbles(b,y0,y1){for(let y=y0;y<y1;y++)for(let x=0;x<b.w;x++){const r=Math.floor((y-y0)/6),q=x+(r%2)*5+Math.floor(H(r,1)*3),c=Math.floor(q/10),e=(y-y0)%6==5||q%10==9;b.p(x,y,'cobble',e?-1.3:(H(c,r,2)-.5)*1.1+((y-y0)%6==0?.4:0))}}
function puddle(b,x,y,rx,ry){for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const e=(i/rx)**2+(j/ry)**2+(H(i>>2,j,4)-.5)*.25;if(e<1)b.p(x+i,y+j,'water',e>.82?-.8:(j%3==0&&H(i>>3,j)>.45?.9:-.1))}}
function house(b,x,w,top,s){const g=72,base=86;
 b.poly([[x-4,top+20],[x+w/2,top],[x+w+3,top+20]],'cloth',(X,Y)=>(Y%4==0?-.8:.1)+(X<x+w/2?.5:-.5));
 b.rect(x,top+20,w,g-top-20,s%2?'stone':'wood',-.2);
 for(let y=top+20;y<g;y++)for(let i=0;i<w;i++){if(s%2?((y%6==0)||((i+(Math.floor(y/6)%2)*5)%10==0)):(i%5==0))b.tint(x+i,y,-.8);if(y>50&&H(i+x,y,6)>.9)b.p(x+i,y,'bone',-.6);if(y==50)b.p(x+i,y,'water',.2)}
 for(const bx of[x,x+w-3])b.rect(bx,top+20,3,g-top-20,'wood',.3);
 b.rect(x,g,w,base-g,'ink');for(let i=2;i<w;i+=11){b.rect(x+i,g,3,base-g+2,'wood',-.1);b.line(x+i,g+12,x+i+8,g,1,'wood',-.5)}b.rect(x-2,g-1,w+4,3,'wood',.7);
 const lit=s%3==1;for(let i=0;i<Math.floor(w/19);i++){const wx=x+8+i*18;b.rect(wx-1,top+25,9,13,'wood',.5);b.rect(wx,top+26,7,11,lit&&i==0?'win':'ink');b.rect(wx+3,top+26,1,11,'wood',0);b.rect(wx,top+31,7,1,'wood',0)}
 const dx=x+w-17;b.rect(dx-1,53,11,18,'wood',.8);b.rect(dx,54,9,17,'wood',-1);b.p(dx+7,63,'bronze',2);for(let i=0;i<5;i++)b.rect(dx-1,73+i*3,11,2,'wood',1-i*.1)}
const post=(b,x,y)=>{b.shade(x+3,y,8,3);b.spr(x,y,q=>{q.rect(-3,-16,6,16,'wood',0);q.rect(-3,-16,2,16,'wood',.8);q.ell(0,-16,3,2,'wood',1);q.rect(-4,-11,8,3,'bone',-.3)})};
const ceu=(b,x0,x1,y1,lx,ly,m='sky')=>{ // nuvens rasgadas com a lua atrás
 for(let y=0;y<y1;y++)for(let x=x0;x<x1;x++){const r=Math.hypot(x-lx,(y-ly)*1.2),n=Math.sin(x*.045+Math.sin(y*.16)*2)*Math.sin(y*.24+x*.013)+Math.sin(x*.11-y*.2)*.3;b.p(x,y,m,.5+y/y1*.9-r/150+(n>.5?-1.1:n>.35?.8:0))}
 for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(x*x+y*y<96){const n=Math.sin((lx+x)*.045+Math.sin((ly+y)*.16)*2)*Math.sin((ly+y)*.24+(lx+x)*.013);b.p(lx+x,ly+y,n>.5?m:'bone',n>.5?1.6:2.6-(H(x>>2,y>>2,3)>.7?1.2:0))}};
const barril=q=>{q.poly([[-6,0],[-8,-8],[-6,-16],[6,-16],[8,-8],[6,0]],'wood',x=>.7-x*.12+(Math.round(x+40)%4==0?-.8:0));for(const y of[-13,-4])q.line(-7,y,7,y,1,'rust',.8);q.ell(0,-16,6,2,'wood',-.6)};
const caixa=q=>{q.rect(-9,-14,18,14,'wood',.2);for(let y=-14;y<0;y+=4)q.rect(-9,y,18,1,'wood',-1.1);q.line(-8,-1,8,-13,2,'wood',.9);q.rect(-9,-14,2,14,'wood',.9);q.rect(7,-14,2,14,'wood',.3)};
const corda=q=>{for(const[r,y]of[[8,0],[7,-2],[6,-4]])for(let a=0;a<6.28;a+=.08)q.p(Math.cos(a)*r,y+Math.sin(a)*r*.4,'oil',a%.4<.2?.2:-1)};
const ancora=q=>{q.line(0,-4,5,-30,3,'rust',.3);q.line(-3,-25,12,-22,2,'rust',.6);q.line(0,-4,-12,-11,3,'rust',.2);q.line(0,-4,13,-5,3,'rust',0);q.ell(6,-32,3,3,'rust',.8);q.ell(6,-32,1,1,'ink')};
const trapo=(b,x0,y0,x1,y1,m)=>{for(let i=0;i<=1;i+=1/Math.abs(x1-x0))b.p(x0+(x1-x0)*i,y0+(y1-y0)*i+Math.sin(i*3.14)*7,'wood',1);for(let i=.12;i<.9;i+=.2){const x=x0+(x1-x0)*i,y=y0+(y1-y0)*i+Math.sin(i*3.14)*7;for(let q=0;q<8;q++)for(let k=0;k<6-(q>5&&q%2?2:0);k++)b.p(x+k,y+q,m,.5-(k%3==0?.8:0)-q*.06)}};
const aro=(b,x,y,t)=>{b.line(x,y,x,y+3,1,'bronze',1);b.rect(x-2,y+3,5,7,'bronze',.4);b.rect(x-1,y+4,3,5,'fire');b.p(x,y+6,'hot')};
export const LUZES={rua:[[65,46,40,.55],[241,38,38,.45],[140,20,60,.4],[111,53,40,.5],[218,53,40,.45]],nave:[[18,66,30,.5],[142,60,30,.45],[178,60,30,.45],[304,66,30,.5],[34,84,40,.22],[106,84,40,.22],[214,84,40,.22],[286,84,40,.22]],lama:[[232,18,74,.5],[246,62,26,.4],[258,60,22,.35]],cisterna:[[80,56,60,.16],[240,56,60,.16]]};
export function rua(){const b=new Buf(320,180);ceu(b,0,320,90,140,20);
 // abertura no meio da rua: o porto seco, a frota encalhada e o farol apagado
 for(let y=58;y<86;y++)for(let x=100;x<182;x++)b.p(x,y,'mud',.5+(Math.sin(x*.1+y*.8)>.85?.8:0)+(y-58)*.01);
 b.poly([[160,60],[162,34],[167,34],[169,60]],'stone',x=>.9-(x-160)*.15);b.rect(161,30,7,4,'ink');b.poly([[160,30],[169,30],[164,25]],'rust',.4);b.rect(161,44,7,4,'rust',.4);
 for(const[x,s,q]of[[118,9,3],[144,7,-2]]){b.poly([[x-s*1.3,63],[x+s*1.4,62],[x+s,69],[x-s,69]],'wood',(X,Y)=>(Y%3==0?-.9:.1));b.line(x,63,x+q,63-s*2.6,1,'wood',.3);b.line(x-s*.7,63-s*1.5,x+s,63-s*1.8,1,'wood',0);b.line(x+q,63-s*2.6,x+s*1.4,62,1,'cloth',.3)}
 cobbles(b,84,180);b.rect(100,76,82,10,'stone',.5);for(let x=100;x<182;x+=9)b.rect(x,77,1,9,'stone',-1);b.rect(99,74,84,3,'stone',1.2);for(let x=100;x<182;x++)if(H(x,3)>.5)b.rect(x,77,1,H(x,4)*6,'water',.1);
 [[-8,58,0,0],[54,50,12,1],[180,42,8,3],[226,56,3,4],[286,50,12,5]].forEach(a=>house(b,...a));
 for(const[x,y]of[[10,8],[94,24],[200,16],[268,12]]){b.rect(x,y,6,13,'stone',.2);b.rect(x-1,y,8,2,'stone',.9);for(let i=0;i<16;i++)b.p(x+3+Math.sin(i*.5)*i*.25+i*.3,y-2-i,'cloth',.6-i*.05)}
 trapo(b,102,40,181,36,'bone');for(const x of[111,218]){b.rect(x-7,50,8,1,'wood',1);aro(b,x,50)}
 b.poly([[58,71],[82,69],[82,71],[58,73]],'rust',.6);b.rect(184,56,14,8,'wood',.9);b.rect(186,58,10,1,'bone',.2);b.rect(186,61,7,1,'bone',.2);
 b.shade(160,88,170,6,-.9);puddle(b,92,150,26,5);puddle(b,226,160,20,4);puddle(b,40,110,15,3);puddle(b,158,116,18,3);
 for(const[x,y,f]of[[112,92,caixa],[126,93,barril],[170,92,ancora],[150,91,corda],[12,94,barril],[300,96,caixa]]){b.shade(x+2,y,12,3);b.spr(x,y,f)}
 for(let i=0;i<46;i++){const x=H(i,11)*320,y=96+H(i,12)*82;H(i,13)>.5?b.line(x,y,x+3+H(i)*3,y+(H(i,2)-.5)*2,1,'bone',-.7):(b.p(x,y,'water',1),b.p(x+1,y,'water',.4))}
 return b}
/** Nave da Sineira. profana: a segunda metade da luta, com os vitrais em sangue e a coisa que mora no sino no lugar dos santos. */
export function nave(profana){const b=new Buf(320,180),V=profana?['sangue','sangue','sangue','rust','sangue']:['aurora','mar','rust','nacar','water'];
 for(let y=0;y<72;y++)for(let x=0;x<320;x++)b.p(x,y,'stone',(y%8==0||(x+(Math.floor(y/8)%2)*9)%18==0?-1:0)-.5+(H(x/18|0,y>>3)-.5)*.6+(H(x>>2,y>>3,8)>.95?-.8:0));
 [34,106,214,286].forEach((x,k)=>{b.poly([[x-17,72],[x-17,28],[x-10,12],[x,4],[x+10,12],[x+17,28],[x+17,72]],'stone',.9);b.poly([[x-13,72],[x-13,30],[x-8,17],[x,9],[x+8,17],[x+13,30],[x+13,72]],'sky',(X,Y)=>-.9+Y*.02);
  for(let y=9;y<72;y++)for(let i=-13;i<14;i++){if(b.m[y*320+x+i]!==b.m[66*320+x-12])continue;const o=(i>>1)+(y>>2)*3,q=H((i+Math.round(Math.sin(y*.5)*1.5)+20)>>2,y>>2,k),quebra=Math.hypot(i-(k%2?5:-4),y-(30+k*9))<9+H(i>>1,y>>1,k)*4;if(!quebra)b.p(x+i,y,V[Math.floor(q*5)],.5+(H(o,y>>2)-.5)*1.2);}
  // santo de vidro: só a silhueta, com halo
  if(!profana){for(let a=0;a<6.28;a+=.1)b.p(x+Math.cos(a)*5,35+Math.sin(a)*5,'oil',1.3);b.ell(x,35,2.5,3,'nacar',1);b.poly([[x-3,38],[x+3,38],[x+6,66],[x-6,66]],k%2?'aurora':'cloth',.7);}else{ // a mesma janela, agora com a dona do sino: capuz em forma de sino, chifres de badalo, olhos acesos
   for(let j=0;j<9;j++){const z=-2.6+j*.65;b.line(x+Math.cos(z)*5,35+Math.sin(z)*5,x+Math.cos(z)*9,35+Math.sin(z)*9-1,1,'ink')}
   b.poly([[x-2,24],[x+2,24],[x+4,30],[x+7,40],[x+9,66],[x-9,66],[x-7,40],[x-4,30]],'ink');b.line(x-4,30,x-9,22,1,'ink');b.line(x+4,30,x+9,22,1,'ink');
   b.p(x-2,33,'hot');b.p(x+2,33,'hot');b.p(x-2,34,'sangue',3);b.p(x+2,34,'sangue',3);for(let y=36;y<44;y++)if(H(y,k)>.4)b.p(x-2+(y&1)*4,y,'sangue',2.5);
   b.line(x-3,40,x,46,1,'sangue',1.5);b.line(x+3,40,x,46,1,'sangue',1.5);for(let y=46;y<66;y+=3)b.rect(x-6+(y%6?1:0),y,12-(y%6?2:0),1,'sangue',.4)}
  b.rect(x,9,1,63,'ink');for(const y of[28,44,60])b.rect(x-13,y,27,1,'ink');
  for(let y=78;y<112;y++)for(let i=-12;i<13;i++)if((i+12)%13&&y%9){const X=x+i*(1+(y-78)*.012)+(y-78)*(x<160?.5:-.5);if(profana)b.p(X,y,'sangue',1.6-(y-78)*.04);else b.tint(X,y,.55-(y-78)*.013)}});
 for(const x of[70,160,250]){b.rect(x-6,0,12,74,'stone',.5);b.rect(x-6,0,3,74,'stone',1.1);b.rect(x+3,0,3,74,'stone',-.6);b.rect(x-9,68,18,8,'stone',.9);b.rect(x-8,10,16,4,'stone',1.1);b.rect(x-8,14,16,1,'ink');for(let i=0;i<5;i++)b.line(x-5+i*2.4,68,x-6+i*2.6+Math.sin(i*4)*3,56-H(i,x)*18,1,'water',.1)}
 // estandartes rasgados, cordas de sino e velas
 for(const x of[70,250])b.poly([[x-5,18],[x+5,18],[x+5,52],[x+2,47],[x-1,55],[x-5,48]],'rust',(X,Y)=>.3+(Y<21?.8:0)-(X-x)*.08);
 for(const[x,l]of[[52,30],[88,44],[134,26],[188,38],[232,28],[268,46]]){b.line(x,0,x,l,1,'oil',-.4);b.ell(x,l+2,1.5,2.5,'oil',.2)}
 cobbles(b,74,180);for(let y=74;y<180;y++)for(let x=0;x<320;x++){const r=Math.hypot(x-160,(y-130)*2),a=Math.atan2((y-130)*2,x-160);if(Math.abs(r-116)<2||Math.abs(r-106)<1)b.p(x,y,'bronze',.1);else if(r>108&&r<114&&Math.abs(a*12/3.1416%1)<.12)b.p(x,y,'bronze',.5);else if(r<104&&r>24&&Math.abs(Math.sin(a*4))<.9/r*1.6)b.p(x,y,'bronze',-.3)}
 puddle(b,64,156,24,4);puddle(b,262,120,22,4);
 for(const[x,y]of[[18,80],[142,78],[178,78],[304,80]])b.spr(x,y,q=>{q.rect(-1,-9,2,9,'bronze',.5);q.rect(-6,-10,13,2,'bronze',.9);for(const[i,h]of[[-5,5],[-1,8],[3,4]]){q.rect(i,-10-h,2,h,'bone',.6);q.p(i,-11-h,'fire');q.p(i,-12-h,'hot')}});
 for(const[x,y,f]of[[106,83,0],[214,83,1]])b.spr(x,y,q=>{q.rect(-17,-5,34,4,'wood',.5);q.poly([[-17,-5],[14,-6],[12,-15],[-15,-13]],'wood',(X,Y)=>.2+(Math.round(Y)%4==0?-1:0));q.rect(-15,-1,3,3,'wood',-.2);q.line(11,-2,17,3,3,'wood',0)},{flip:!!f});
 for(let i=0;i<30;i++){const q=H(i,21),x=q<.5?H(i,22)*54:266+H(i,22)*54,y=84+H(i,23)*14;b.ell(x,y,1+H(i)*2,1+H(i,2),'stone',.5)}
 return b}
function boat(q){q.poly([[-46,-12],[-34,-30],[30,-36],[50,-26],[38,-4],[-28,0]],'wood',(x,y)=>(Math.round(y+x*.1+90)%6==0?-1.3:0)-(y+18)*.03);q.poly([[-34,-30],[30,-36],[50,-26],[-22,-19]],'ink');for(let i=-18;i<40;i+=11)q.line(i-6,-30-i*.1,i+4,-22-i*.09,2,'wood',-.2);q.line(-46,-12,-22,-19,2,'wood',1);q.line(-22,-19,50,-26,2,'wood',1.1);q.ell(14,-11,7,6,'ink');for(const x of[9,14,19])q.line(x,-17,x-1,-6,1,'wood',.4);q.line(2,-26,-12,-62,3,'wood',.3);q.line(-22,-50,6,-57,2,'wood',0);q.line(-12,-62,44,-28,1,'oil',-.6);q.poly([[-20,-49],[4,-55],[6,-40],[0,-44],[-4,-34],[-10,-42],[-16,-34]],'bone',(x,y)=>-1+(x%5==0?-.7:0));for(let i=0;i<16;i++)q.ell(-25+H(i)*58,-6-H(i,2)*8,1.5,1.5,'bone',0);for(let i=0;i<14;i++)q.line(-24+i*5,-18-i*.6,-24+i*5,-14-i*.6+H(i,9)*7,1,'water',.2)}
// popa de galeão afundada na lama, com as janelas ainda acesas
function popa(q){q.poly([[-40,0],[-34,-40],[-22,-50],[34,-44],[44,-22],[40,0]],'wood',(x,y)=>.2+(Math.round(y-x*.1+90)%6==0?-1.2:0)-x*.012);q.line(-34,-40,38,-35,3,'bronze',.1);q.line(-38,-18,43,-15,2,'bronze',-.2);for(let i=0;i<5;i++){const x=-25+i*13,y=-32+i*.4;q.rect(x-1,y-1,9,12,'wood',1);q.rect(x,y,7,10,i==2||i==3?'win':'ink');q.rect(x+3,y,1,10,'wood',0);q.rect(x,y+5,7,1,'wood',0)}q.line(-22,-50,34,-44,3,'wood',1.1);q.line(-8,-48,-2,-84,3,'wood',.3);q.line(-20,-72,14,-68,2,'wood',.2);q.poly([[-18,-71],[12,-67],[8,-50],[2,-58],[-4,-49],[-10,-60],[-16,-54]],'cloth',(x,y)=>.5+(Math.round(x)%5==0?-.8:0));q.line(-2,-84,36,-45,1,'oil',-.6);for(let i=0;i<20;i++)q.ell(-34+H(i,3)*72,-3-H(i,4)*10,1.5,1.5,'bone',0)}
export function cemiterio(){const b=new Buf(320,180);ceu(b,0,320,92,232,18);
 for(const[x,h]of[[18,30],[40,44],[128,34],[150,52],[176,38],[300,40]]){b.line(x,88,x+(H(x)-.5)*14,88-h,2,'cloth',.3);b.line(x-7,88-h*.7,x+9,88-h*.62,1,'cloth',.2);b.line(x+(H(x)-.5)*14,88-h,x+15,86,1,'cloth',-.2)}
 for(let x=0;x<320;x++){const h=3+Math.sin(x*.03)*3+Math.sin(x*.011+2)*4;b.rect(x,84-h,1,h+1,'mud',-.3)}
 for(let y=84;y<180;y++)for(let x=0;x<320;x++){const p=(y-84)/96,n=Math.sin(x*.031+y*.07+Math.sin(y*.11)*2)+Math.sin(x*.053-y*.13+1)*.7,o=Math.sin(y*(.95-p*.45)+Math.sin(x*.04+y*.02)*2.6+x*.03),poca=n>1.12;b.p(x,y,poca?'water':'mud',poca?(n<1.2?-.7:.35+(o>.6?.6:0)):.35+(o>.75?.75:o<-.7?-.55:0)+(H(x>>1,y,2)-.5)*.5+(n>1?-.5:0))}
 b.shade(70,92,50,6,-1);b.spr(66,96,boat);b.shade(262,92,50,6,-1);b.spr(262,95,popa,{grande:true});
 b.spr(160,92,q=>{for(let i=-4;i<5;i++){const h=34-Math.abs(i)*3;q.line(i*7,0,i*8,-h*.6,3,'wood',.4);q.line(i*8,-h*.6,i*5.5,-h,2,'wood',.5)}q.line(-32,0,32,0,4,'wood',.6)});
 for(const[x,y]of[[12,168],[308,166],[214,172]])b.spr(x,y,q=>{q.line(0,0,3,-13,3,'wood',.2);q.line(3,-13,5,-17,1,'wood',.5)});
 b.shade(120,102,12,3);b.spr(120,102,ancora);
 for(let i=0;i<34;i++){const x=H(i,31)*320,y=98+H(i,32)*80,k=H(i,33);if(k<.4){b.ell(x,y,1.5,1,'bone',.3)}else if(k<.6){b.line(x-4,y,x+4,y-1,1,'bone',.2);for(let j=-3;j<4;j+=2)b.line(x+j,y-2,x+j,y+1,1,'bone',-.1)}else b.line(x,y,x+3+k*6,y+(k-.8)*6,1,'wood',-.3)}
 return b}
/** Cais final. volta: 0 é a noite com o mar seco; 1 é o amanhecer com o mar de volta. */
export function caisFinal(b, volta, semFarol) {
  const ceu = volta ? 'aurora' : 'abismo';
  for (let y = 0; y < 72; y++) for (let x = 0; x < 320; x++) { // nuvens em redemoinho em volta dela
    const dx = x - 175, dy = (y - 34) * 1.9, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = volta ? Math.sin(x * .025 + Math.sin(y * .15) * 1.5) * Math.sin(y * .23) : Math.sin(a * 3 + r * .055) + Math.sin(a * 7 - r * .09) * .35;
    b.p(x, y, ceu, (volta ? -.2 + y / 72 * 2.6 : .7 - r / 260 + y / 72 * .5) + (n > .55 ? .8 : n < -.6 ? -.7 : 0));
  }
  if (volta) { b.ell(96, 70, 17, 17, 'hot'); for (let y = 56; y < 70; y += 4) b.rect(79, y, 35, 1, 'aurora', 2); }
  for (let y = 68; y < 92; y++) for (let x = 0; x < 320; x++) { const s = Math.sin(x * .07 + y * 1.1) + Math.sin(x * .03 - y * .7), sol = volta && Math.abs(x - 96) < 8 + (y - 68) * .7 && (x + y * 3) % 5 < 3; b.p(x, y, sol ? 'hot' : volta ? 'water' : s > 1.4 ? 'water' : 'mud', volta ? .8 + (s > 1 ? 1.4 : 0) - (y - 68) * .03 : s > 1.4 ? .7 : -.4 + (y - 68) * .03 + (H(x >> 1, y, 3) - .5)); }
  if (!volta) for (const [x, s, q] of [[42, 9, 1], [112, 6, -1], [226, 7, 1], [262, 11, -1]]) { for (let i = -s; i <= s; i++) b.line(x + i, 79 - s * .3 + Math.abs(i) * .1, x + i * .7, 80, 1, 'wood', -.4); b.line(x, 79, x + q * 4, 79 - s * 1.7, 1, 'wood', -.2); for (let i = -2; i < 3; i++) b.line(x + i * 3, 78, x + i * 3.6, 73, 1, 'wood', -.3); } // frota no fundo seco
  // farol à direita, com a casa ao pé
  if (semFarol) { b.poly([[283, 90], [284, 74], [289, 78], [293, 70], [299, 77], [305, 72], [306, 90]], 'stone', x => 1.1 - (x - 284) * .12); for (let i = 0; i < 12; i++) b.ell(276 + H(i, 41) * 38, 88 + H(i, 42) * 5, 2, 1.5, i % 3 ? 'stone' : 'rust', .5); } else {
  b.poly([[283, 90], [287, 27], [301, 27], [306, 90]], 'stone', (x, y) => 1.2 - (x - 284) * .12 + (y % 6 === 0 ? -.7 : 0)); for (const y of [38, 64]) for (let q = 0; q < 8; q++) for (let x = 284 - (y - 27) * .03; x < 304; x++) b.p(x, y + q, 'rust', 1.1 - (x - 284) * .12); b.rect(283, 25, 23, 3, 'bronze', .8); b.rect(288, 13, 13, 12, 'ink'); for (const x of [287, 294, 301]) b.rect(x, 12, 1, 13, 'bronze', 1); b.poly([[285, 13], [304, 13], [295, 4]], 'rust', .6); b.line(295, 4, 295, 0, 1, 'bronze', 1); b.rect(293, 52, 4, 6, 'ink'); b.rect(291, 78, 7, 12, 'wood', -.4);
  }
  // cais de pedra lavrada, com a beirada gasta
  for (let y = 88; y < 180; y++) for (let x = 0; x < 320; x++) { const d = (y - 88) / 92, h = y < 97 ? 9 : y < 109 ? 12 : y < 124 ? 15 : y < 142 ? 18 : y < 163 ? 21 : 24, y0 = y < 97 ? 88 : y < 109 ? 97 : y < 124 ? 109 : y < 142 ? 124 : y < 163 ? 142 : 163, l = h * 2.1, q = Math.floor((x + y0 * 7) / l), i = (x + y0 * 7) % l, j = y - y0, junta = j === 0 || i < 1, m = H(q, y0), lasca = H(x >> 1, y >> 1, 6) > .965, poca = Math.sin(x * .045 + y0) + Math.sin(x * .019 + y * .2) > 1.55; b.p(x, y, poca ? 'water' : 'cobble', junta ? -1.4 : poca ? .5 + (y % 3 === 0 ? .7 : 0) : (m - .5) * .9 + (j === 1 || i < 2 ? .6 : 0) - (lasca ? 1.1 : 0) + d * .1); }
  for (let x = 0; x < 320; x++) { const f = H(x >> 3, 2) * 3; b.rect(x, 86 + f * .5, 1, 4, 'stone', 1.2 - (x % 23 === 0 ? 1.6 : 0)); if (H(x, 9) > .6) b.rect(x, 90, 1, H(x, 4) * 5, 'water', .1); }
  for (const x of [20, 98, 208]) b.spr(x, 97, q => { q.rect(-4, -10, 9, 10, 'rust', .2); q.ell(0, -11, 6, 2.5, 'rust', .9); q.chain([[4, -5], [16, -1], [27, -3]], 'stone'); });
  b.shade(294, 91, 20, 4, -1); return b;
}
// Rua do porto com quatro telas de largura, em três camadas que andam em velocidades diferentes.
// Material 0 é vazado: deixa ver a camada de trás.
export const LARGA=1280,PORTA=1180;
export const LUZ_LARGA=[[66,46,40,.5],[214,44,38,.45],[330,52,40,.5],[452,52,40,.5],[560,42,38,.45],[700,66,44,.5],[905,66,44,.5],[1010,46,38,.45],[1140,58,40,.5],[1220,58,40,.5],[1180,30,46,.35]];
// casas da rua larga: x, largura, topo do telhado, estilo (os bairros vivos põem chaminés e gaivotas nelas)
export const CASAS_DA_RUA=[[-8,58,0,0],[54,50,12,1],[108,62,4,2],[172,44,14,3],[220,60,0,4],[284,48,10,5],[334,52,6,3],[516,46,12,2],[564,56,2,1],[950,52,10,4],[1004,60,2,5]];
export function ruaLarga(){
 const longe=new Buf(440,180);ceu(longe,0,440,92,236,20);
 for(let i=0,x=-6;x<440;i++){const w=10+H(i,8)*14,h=8+H(i,9)*16;longe.poly([[x,92],[x,82-h],[x+w/2,74-h],[x+w,82-h],[x+w,92]],'cloth',-.9);if(H(i,3)>.6)longe.rect(x+w/2-1,84-h,2,2,'win');x+=w-1}
 const meio=new Buf(760,180);for(let x=0;x<760;x++)for(let y=72+Math.round(Math.sin(x*.03)*2);y<92;y++)meio.p(x,y,'mud',.3+(Math.sin(x*.07+y*.8)>.85?.8:0));
 meio.poly([[402,74],[405,28],[417,28],[420,74]],'stone',x=>.7-(x-402)*.09);meio.rect(404,20,14,8,'ink');meio.poly([[401,20],[421,20],[411,10]],'rust',.3);for(const y of[40,58])meio.rect(403,y,17,6,'rust',.2);
 meio.spr(330,84,boat);meio.spr(500,86,boat,{flip:true});meio.spr(650,84,popa);
 const b=new Buf(LARGA,180);cobbles(b,84,180);
 // casario, mercado, doca aberta e adro da igreja
 for(const[x,w,top,s]of CASAS_DA_RUA)house(b,x,w,top,s);
 for(let i=0;i<3;i++){const x=396+i*40,c=['rust','cloth','oil'][i];for(const q of[x,x+32])b.rect(q,52,2,36,'wood',.3);b.rect(x,74,34,4,'wood',.8);b.rect(x,78,34,9,'wood',-.5);for(let j=0;j<36;j++)b.line(x-1+j,46,x-2+j*1.06,56+(j%6<3?2:0),1,c,j%12<6?.7:-.3);for(let j=0;j<5;j++)b.ell(x+5+j*6,72,2.4,2,j%2?'flesh':'bone',.1)}
 b.rect(622,76,326,10,'stone',.5);for(let x=622;x<948;x+=9)b.rect(x,77,1,9,'stone',-1);b.rect(621,74,328,3,'stone',1.2);for(let x=622;x<948;x++)if(H(x,3)>.5)b.rect(x,77,1,H(x,4)*6,'water',.1);
 for(const x of[640,700,770,840,905]){b.rect(x-2,60,4,15,'wood',.4);b.rect(x-3,58,6,3,'wood',1);if(x==700||x==905){b.rect(x-2,60,4,-0||1,'wood');aro(b,x,50);b.line(x,48,x,58,1,'bronze',.6)}}
 // fachada da igreja
 b.rect(1090,30,180,56,'stone',-.1);for(let y=30;y<86;y++)for(let x=1090;x<1270;x++)if(y%8==0||(x+(y>>3)%2*9)%18==0)b.tint(x,y,-.9);
 b.poly([[1128,32],[1180,-14],[1232,32]],'stone',(x,y)=>(y%8==0?-1:.2));b.line(1128,32,1180,-14,2,'stone',1.1);b.line(1180,-14,1232,32,2,'stone',.5);
 for(const x of[1088,1250]){b.rect(x,6,24,80,'stone',.5);b.rect(x,6,5,80,'stone',1.1);b.rect(x+19,6,5,80,'stone',-.7);for(let y=14;y<86;y+=8)b.rect(x,y,24,1,'stone',-.6);b.rect(x-2,4,28,4,'stone',1);b.poly([[x+7,40],[x+7,24],[x+12,18],[x+17,24],[x+17,40]],'ink')}
 for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const r=Math.hypot(x,y);if(r<10)b.p(1180+x,24+y,r>8.4?'stone':Math.abs(Math.sin(Math.atan2(y,x)*4))<.2?'ink':['aurora','mar','rust'][Math.floor(H(x>>2,y>>2)*3)],r>8.4?1.3:1)}
 b.poly([[1160,88],[1160,56],[1168,44],[1180,38],[1192,44],[1200,56],[1200,88]],'stone',1.1);b.poly([[1164,88],[1164,58],[1171,48],[1180,43],[1189,48],[1196,58],[1196,88]],'ink');
 for(const x of[1140,1220]){b.rect(x-4,56,8,1,'bronze',1);aro(b,x,55)}
 for(let i=0;i<4;i++)b.rect(1156-i*4,86+i*3,48+i*8,3,'stone',1.1-i*.15);
 for(const[x,y,f]of[[16,94,barril],[104,92,caixa],[214,94,corda],[300,95,caixa],[378,94,barril],[520,94,barril],[534,95,caixa],[726,93,corda],[800,96,ancora],[930,94,caixa],[1066,95,barril]]){b.shade(x+2,y,12,3);b.spr(x,y,f)}
 for(let i=0;i<14;i++)puddle(b,40+i*92+H(i,31)*30,108+H(i,32)*60,14+H(i,33)*14,3+H(i,34)*2);
 return{longe,meio,frente:b}}
// porta dupla da igreja; aberta, deixa ver a luz das velas lá dentro
export const portaIgreja=aberta=>b=>{const arco=y=>y>-30?15:y>-40?15-(-30-y)*.7:8-(-40-y)*1.6;
 for(let y=-44;y<0;y++)for(let x=-Math.floor(arco(y));x<=arco(y);x++){if(aberta&&Math.abs(x)<10)b.p(x,y,y>-6?'cobble':'rust',y>-6?.6:-1.1+(y+44)*.03);else b.p(x,y,'wood',(x===0?-2:Math.abs(x)%4==0?-.9:.3)+(x<0?.2:-.2))}
 if(aberta){for(const x of[-5,5]){b.rect(x,-16,2,8,'bone',.8);b.p(x,-18,'fire');b.p(x,-17,'hot')}return}
 for(const y of[-30,-12])b.rect(-14,y,29,2,'rust',.8);for(const x of[-3,3])b.ell(x,-19,1.5,1.5,'bronze',1.4)};
export{ceu,house,cobbles,puddle,barril,corda};
