import{H}from'./pixel.js';
export const rain=(g,t,n,w,h,cor=['#2b6a7088','#68a08c99'])=>{for(let i=0;i<n;i++){const sp=150+H(i,1)*80,y=(H(i,2)*h+t*sp)%(h+12)-6,x=(H(i,3)*w-y*.25+w)%w|0;g.fillStyle=i%3?cor[0]:cor[1];g.fillRect(x,y|0,1,3);g.fillRect(x-1,(y|0)+3,1,2)}};
// f: chama de 0 a 1; st: fôlego; rec: chama recuperável; m: faroleiro
// poeira suspensa dos lugares fechados
export const poeira=(g,t)=>{for(let i=0;i<26;i++){const x=(H(i,3)*320+Math.sin(t*.4+i)*9+t*(2+H(i,5)*3))%320|0,y=(H(i,4)*150+Math.sin(t*.3+i*2)*7+20)|0;g.fillStyle=i%3?'#8a806255':'#dcb95a66';g.fillRect(x,y,1,1)}};
export function hud(g,f,t,st,rec,m){const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 r(8,7,18,28,'#060a0f');r(9,8,16,2,'#dcb95a');r(9,32,16,2,'#8d8f52');r(13,5,8,2,'#8d8f52');r(10,10,14,22,'#12212a');r(10,10,1,22,'#4a7462');r(23,10,1,22,'#4a7462');
 const n=Math.round(20*f);if(rec>0){const q=Math.max(1,Math.round(20*rec)),y=Math.max(10,32-n-q);r(13,y,9,q,'#7c321d');r(13,y,9,1,'#e0803a')}
 for(let i=0;i<n;i++){const k=i/n,w=Math.max(1,Math.round(9*Math.sin((1-k)*2.3+.45)*(.5+f*.5))),s=Math.round(Math.sin(t*9+i*.7)*k*1.4);r(17-(w>>1)+s,31-i,w,1,k<.35?'#fff3c0':k<.7?'#ffc64a':'#f0802a')}
 r(29,10,64,7,'#060a0f');for(let i=0;i<9;i++){r(30+i*7,11,6,5,'#060a0f');r(31+i*7,12,4,3,i<st*9?'#c4bd9c':'#2c3a3d')}
 r(30,20,18,14,'#060a0f');r(31,21,16,12,'#1d343c');
 if(m.arma=='arpao'){if(m.forma){for(let i=0;i<9;i++)r(33+i,29-(i%3?1:0)-(i>>2),1,1,'#c4bd9c');r(41,23,3,4,'#efe4bf')}else{r(33,27,9,1,'#a3753f');r(42,25,2,5,'#efe4bf');r(44,26,1,3,'#efe4bf')}}
 else if(m.forma){r(34,26,10,1,'#c4bd9c');r(34,23,1,3,'#efe4bf');r(43,27,1,3,'#efe4bf');r(38,25,2,3,'#a3753f')}
 else for(const x of[35,41]){r(x,24,1,6,'#c4bd9c');r(x,24,3,1,'#efe4bf');r(x+2,25,1,2,'#efe4bf');r(x-1,29,3,2,'#a3753f')}
 if(m.frascos)r(50,20,Math.min(6,m.frascos)*7+1,14,'#060a0f');for(let i=0;i<Math.min(6,m.frascos);i++){r(53+i*7,21,2,3,'#a3753f');r(52+i*7,24,4,7,'#e0803a');r(53+i*7,26,1,3,'#ffc64a')}}
const glyph={A:[2,5,7,5,5],S:[3,4,2,1,6],I:[7,2,2,2,7],N:[5,7,7,7,5],E:[7,4,6,4,7],R:[6,5,6,5,5],O:[7,5,5,5,7],U:[5,5,5,5,7],F:[7,4,6,4,4],G:[7,4,5,5,7],D:[6,5,5,5,6],V:[5,5,5,5,2],L:[4,4,4,4,7],Z:[7,1,2,4,7],C:[3,4,4,4,3],H:[5,5,7,5,5],T:[7,2,2,2,2],' ':[0,0,0,0,0],0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,2,2,2],8:[7,5,7,5,7],9:[7,5,7,1,7]};
export const text=(g,s,x,y,c)=>{g.fillStyle=c;[...s].forEach((ch,i)=>glyph[ch].forEach((r,j)=>{for(let k=0;k<3;k++)if(r>>(2-k)&1)g.fillRect(x+i*4+k,y+j,1,1)}))};
