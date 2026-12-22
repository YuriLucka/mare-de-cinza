// Cenários da introdução: o porto antes e depois do mar, e o pé do farol.
import{Buf,H}from'./pixel.js';
import{ceu,house,cobbles,puddle,barril,corda}from'./cenario.js';
const torre=(b,x,y,h,w)=>{b.poly([[x-w,y],[x-w*.62,y-h],[x+w*.62,y-h],[x+w,y]],'bone',(X,Y)=>-.1-(X-x)/w*.8+(Math.floor((Y-y+200)/13)%2?-1.3:0));b.rect(x-w*.8,y-h-3,w*1.6+1,3,'stone',1.1)};
// porto visto do mar; noite: depois que o farol apaga
export function porto(noite){const b=new Buf(320,180);ceu(b,0,320,100,noite?96:60,noite?24:40,noite?'sky':'aurora');
 for(let i=0,x=-4;x<196;i++){const w=13+H(i,8)*12,h=14+H(i,9)*20;b.poly([[x,102],[x,90-h],[x+w/2,80-h],[x+w,90-h],[x+w,102]],'cloth',(X,Y)=>(noite?-.7:.1)+(X<x+w/2?.3:-.3)-(Y<90-h?.2:0));if(H(i,3)>(noite?.55:.2)){b.rect(x+w/2-2,93-h,2,3,'win');if(w>18)b.rect(x+w/2+3,98-h,2,3,'win')}x+=w-1}
 b.rect(0,98,200,6,'wood',.2);for(let x=2;x<200;x+=8)b.rect(x,98,2,12,'wood',-.6);
 b.poly([[206,106],[220,90],[244,84],[278,84],[300,92],[320,94],[320,112],[206,112]],'stone',(x,y)=>(H(x/6|0,y/5|0)-.5)*1.5-(x-262)*.008);
 torre(b,262,86,52,11);b.rect(258,78,8,9,'ink');for(const y of[48,62])b.rect(261,y,3,5,'ink');
 b.rect(256,21,13,11,'ink');for(const x of[256,262,268])b.rect(x,21,1,11,'bronze',.8);b.poly([[253,21],[271,21],[262,11]],'rust',x=>.5-(x-262)*.1);
 return b}
export const veleiro=q=>{q.poly([[-15,-5],[16,-6],[11,0],[-11,0]],'wood',(x,y)=>.4+(y>-3?-.8:0));q.line(0,-5,0,-30,1,'wood',.8);q.poly([[2,-29],[2,-9],[14,-9]],'bone',(x,y)=>.5-(x-2)*.07);q.poly([[-2,-25],[-2,-9],[-10,-9]],'bone',.1);q.p(-12,-7,'fire')};
// gente que desce ao lodo; torto: já não é bem gente
export const gente=(torto,t)=>q=>{const s=Math.sin(t*3)*1.4;q.rect(-3+s,-4,2,4,'cloth',-.5);q.rect(1-s,-4,2,4,'cloth',-.5);q.poly([[-5,-3],[5,-3],[3,-15],[-3,-15]],'cloth',x=>.4-x*.12);q.ell(torto?3:1,torto?-15:-18,3,3,'cloth',.7);
 if(torto){q.line(3,-12,9,-4,1,'flesh',.6);q.line(-3,-12,-8,-3,1,'flesh',.3);q.p(5,-15,'eye');q.p(4,-15,'eye')}else{q.line(3,-13,8,-11,1,'cloth',1);q.rect(7,-10,3,4,'fire');q.p(8,-9,'hot')}};
// pé do farol, encostado no começo da rua: a coluna 320 daqui é a coluna 0 da rua
export function peDoFarol(){const b=new Buf(320,180);cobbles(b,84,180);
 for(let x=0;x<320;x++){const h=70+Math.sin(x*.05)*3+H(x>>3,2)*4;if(x<92||x>212)b.rect(x,h,1,86-h,'stone',(x>>3)%2?.1:-.3)}
 b.poly([[104,88],[114,-40],[190,-40],[200,88]],'bone',(x,y)=>-.2-(x-152)*.018+(Math.floor((y+60)/26)%2?-1.2:0)+(y%6==0?-.5:0));
 b.rect(98,82,108,6,'stone',.9);b.rect(94,86,116,3,'stone',.3);for(const[x,y]of[[130,18],[172,-2]]){b.rect(x,y,9,15,'ink');b.rect(x-1,y-1,11,2,'stone',1)}
 b.poly([[138,88],[138,54],[143,46],[152,42],[161,46],[166,54],[166,88]],'stone',1.1);b.rect(142,56,21,32,'ink');
 house(b,312,58,0,0);for(const[x,y,f]of[[84,94,barril],[232,93,corda],[72,97,barril]]){b.shade(x+2,y,12,3);b.spr(x,y,f)}
 puddle(b,60,140,22,4);puddle(b,236,150,26,5);puddle(b,178,122,14,3);return b}
export const portaFarol=abre=>b=>{b.rect(-10,-32,21,32,abre>0?'ember':'wood',abre>0?0:-.6);const w=Math.round(21*(1-abre*.72));b.rect(-10,-32,w,32,'wood',.5);for(let x=-10;x<-10+w;x+=4)b.rect(x,-32,1,32,'wood',-.9);for(const y of[-26,-8])b.rect(-10,y,w,2,'rust',.8);b.p(-12+w,-15,'bronze',2)};
