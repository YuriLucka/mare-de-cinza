// Motor de pixels: cada ponto guarda material e tom; a luz escolhe a cor final.
export const R={
stone:'0a1218 12212a 1d343c 335054 60756a a39a78',cobble:'090f15 0f1b23 182a31 2a4044 4f5f56 8a8062',
mud:'0b0f12 151a1b 232826 3a3a30 5c533d 8d7850',wood:'0c0d11 1a1719 2c2423 473529 6e4d31 a3753f',
bone:'161d22 2c3a3d 526060 8a8f80 c4bd9c efe4bf',oil:'1a1410 36270f 5f4213 94681a cc9726 f2c94c',
flesh:'10191d 1d2f32 33504e 567468 8b9c80 c5c59a',rust:'140d10 2b1515 4c2019 7c321d b34f26 e0803a',sangue:'0b0306 24050a 450a12 6e0e18 a3141f d8302c',
bronze:'0c1716 16302c 26504a 4a7462 8d8f52 dcb95a',cloth:'0a0e16 101a26 1b2b3b 2d4352 50666a 8a9384',
water:'0a1a22 0f2a33 184450 2b6a70 68a08c e0c070',sal:'1a2330 39475a 6f7f8c a9b2b0 dcd9c8 fff8e6',aurora:'1c1f33 3a3350 6e4a5e a86a62 dd9a70 f7d49a',
mar:'0a1826 102c42 1b4d66 3a8794 86c9c0 e6fae6',
contra:'0b0a1c 1b1738 2b2456 3f3478 544894 6a60ac',
kraken:'07110f 10241f 1e4236 35644b 5f8f60 a9c07a',
nacar:'14121f 2c2942 514f70 85869c bdbfc0 f5ecd6',abismo:'0b0a1c 17132f 2a214c 46366c 765688 c295a6',afogado:'0d141c 1c2b38 34505a 5a7f80 93b0a0 d3dcc0',
sky:'0c1d27 12303a 1d4850 37666a 6d8e80 b9b48c'};
for(const[k,c]of Object.entries({ink:'060a0f',hot:'fff3c0',fire:'ffc64a',ember:'f0802a',win:'d98a32',eye:'a8f0d8'}))R[k]=Array(6).fill(c).join(' ');
export const names=Object.keys(R),M={},RGB=[null];
names.forEach((n,i)=>{M[n]=i+1;RGB.push(R[n].split(' ').map(h=>[0,2,4].map(j=>parseInt(h.substr(j,2),16))))});
export const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
export const H=(x,y=0,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s,982451653);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
export class Buf{
 constructor(w,h){this.w=w;this.h=h;this.m=new Uint8Array(w*h);this.b=new Float32Array(w*h);this.ox=0;this.oy=0}
 p(x,y,m,b=0){x=Math.round(x+this.ox);y=Math.round(y+this.oy);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.m[i]=M[m];this.b[i]=b}
 tint(x,y,d){x=Math.round(x+this.ox);y=Math.round(y+this.oy);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.b[y*this.w+x]+=d}
 rect(x,y,w,h,m,b=0){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,m,b)}
 ell(cx,cy,rx,ry,m,b=0,v=1.1){for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const n=x/rx,k=y/ry;if(n*n+k*k<=1.02)this.p(cx+x,cy+y,m,b-(n*.45+k*.8)*v)}}
 shade(cx,cy,rx,ry,d=-1.3){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x/rx)**2+(y/ry)**2<=1)this.tint(cx+x,cy+y,d)}
 poly(a,m,b=0){const f=typeof b=='function'?b:()=>b,ys=a.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){const xs=[];a.forEach((p,i)=>{const q=a[(i+1)%a.length],Y=y+.01;if((p[1]<=Y)!=(q[1]<=Y))xs.push(p[0]+(Y-p[1])/(q[1]-p[1])*(q[0]-p[0]))});xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<=Math.round(xs[i+1]);x++)this.p(x,y,m,f(x,y))}}
 line(x0,y0,x1,y1,t,m,b=0){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)),o=(t-1)/2;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let j=0;j<t;j++)for(let k=0;k<t;k++)this.p(x+k-o,y+j-o,m,b+(t>1?(j==0?.5:j==t-1?-.6:0):0))}}
 chain(pts,m='stone'){for(let i=0;i+1<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[i+1],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)));for(let k=0;k<n;k++){const x=a+(c-a)*k/n,y=b+(d-b)*k/n;if(k%3<2)this.p(x,y,m,1.4);if(k%3==0)this.p(x,y+1,m,.3)}}}
 copy(o){this.m.set(o.m);this.b.set(o.b)}
 // cola um quadro mais estreito na coluna x (mesma altura)
 cola(o,x){for(let y=0;y<this.h;y++){this.m.set(o.m.subarray(y*o.w,(y+1)*o.w),y*this.w+x);this.b.set(o.b.subarray(y*o.w,(y+1)*o.w),y*this.w+x)}}
 // margens de m colunas: o cenário da borda continua espelhado e some no escuro
 estende(m){if(!m)return;const W=this.w;for(let y=0;y<this.h;y++){const r=y*W;for(let k=0;k<m;k++){const e=r+m-1-k,d=r+W-m+k,a=r+m+k,z=r+W-m-1-k,q=(k+1)/m*1.6;this.m[e]=this.m[a];this.b[e]=this.b[a]-q;this.m[d]=this.m[z];this.b[d]=this.b[z]-q}}}
 // sprite com contorno. o: {flip, claro: soma de tom, sy: altura, falha: fração de pixels omitidos}
 spr(x,y,f,o={}){const t=o.grande?TMG:TMP,P=o.grande?126:90;t.m.fill(0);t.b.fill(0);t.ox=90;t.oy=P;f(t);const X=Math.round(x+this.ox),Y=Math.round(y+this.oy),sy=o.sy??1,W=t.w,c=o.claro||0;
  const at=(i,j)=>i<0||j<0||i>=W||j>=t.h?0:t.m[j*W+i];
  for(let dj=-P;dj<20;dj++){const j=P+Math.round(dj/sy),y2=Y+dj;if(j<0||j>=t.h||y2<0||y2>=this.h)continue;
   for(let i=0;i<W;i++){const x2=X+(o.flip?90-i:i-90);if(x2<0||x2>=this.w)continue;
    if(o.falha&&BAY[(y2&3)*4+(x2&3)]+.5<o.falha)continue;
    const k=j*W+i,m=t.m[k],z=y2*this.w+x2;
    // borda iluminada em cima e escura embaixo: dá volume a qualquer figura
    if(m){this.m[z]=m;this.b[z]=t.b[k]+c+(at(i,j-1)?at(i,j+1)?0:-.45:.45)}else if(at(i+1,j)||at(i-1,j)||at(i,j+1)||at(i,j-1))this.m[z]=M.ink}}}
}
const TMP=new Buf(180,110),TMG=new Buf(180,146);
let IM=null,LZ=new Float32Array(160*90);
// luz calculada em meia resolução; o pontilhado continua por pixel. ls: [x, y, raio, força]
// feixe: cone no chão {x, y, a: ângulo, w: meia abertura, f: força}
export function paint(g,b,amb,ls,feixe){const LW=b.w>>1;if(!IM||IM.width!==b.w)IM=g.createImageData(b.w,b.h);if(LZ.length!==LW*90)LZ=new Float32Array(LW*90);const d=IM.data;LZ.fill(amb);
 for(const[a,c,r,p]of ls){if(!(r>0)||!p)continue;const y0=Math.max(0,Math.floor((c-r/1.25)/2)),y1=Math.min(90,Math.ceil((c+r/1.25)/2)+1),x0=Math.max(0,Math.floor((a-r)/2)),x1=Math.min(LW,Math.ceil((a+r)/2)+1),r2=r*r;for(let y=y0;y<y1;y++){const dy=(y*2-c)*1.25,o=y*LW;if(Math.abs(dy)<r)for(let x=x0;x<x1;x++){const dx=x*2-a,q=dx*dx+dy*dy;if(q<r2)LZ[o+x]+=(1-Math.sqrt(q)/r)*p}}} // só o quadrado em volta de cada luz
 if(feixe){const{x:X,y:Y,a,w,f}=feixe,c=Math.cos(a),s=Math.sin(a),T=Math.tan(w);for(let y=42;y<90;y++)for(let x=0;x<LW;x++){const dx=x*2-X,dy=(y*2-Y)*1.8,u=dx*c+dy*s;if(u>0){const v=Math.abs(dy*c-dx*s)/(u*T+6);if(v<1)LZ[y*LW+x]+=f*(1-v*v)*(1-u/520)}}}
 // luz forte é comprimida: somar lanternas não apaga o relevo do que está perto
 for(let y=0,i=0;y<b.h;y++)for(let x=0;x<b.w;x++,i++){const z=LZ[(y>>1)*LW+(x>>1)],l=Math.max(0,Math.min(5,Math.floor((z>.66?.66+(z-.66)*.38:z)*5+b.b[i]+BAY[(y&3)*4+(x&3)]*.95+.3))),c=RGB[b.m[i]||1][l];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}
 const T=g.getTransform();g.putImageData(IM,T.e,T.f)} // putImageData ignora a transformação: o deslocamento vem dela
