// Draws the postcard: a rendered scene, one candle for each year and the words.
import {years as age,count,wrap,longDay} from './birthday.mjs';
export const views={wide:{w:1760,h:990,f:1.75,sx:.42,sy:-.165},tall:{w:1080,h:1350,f:1.16,sx:0,sy:-.235}};
// The same camera as in the render, so candles stand exactly on the cake.
const eye=[0,4.15,10.4],aim=[0,1.45,0],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const ahead=unit(sub(aim,eye)),right=unit(cross(ahead,[0,1,0])),up=cross(right,ahead);
export function project(p,v){const d=sub(p,eye),z=dot(d,ahead);return {x:v.w/2+(dot(d,right)/z*v.f+v.sx)*v.h,y:v.h/2-(dot(d,up)/z*v.f+v.sy)*v.h,k:v.f*v.h/z}}
const TOP=1.945;
// Up to nine candles make one ring, more make two or three.
function ring(i,n){
 if(n===1)return [0,1,0];if(n<10)return [n<7?.74:.96,n,i];
 const outer=n<25?Math.ceil(n*.66):Math.ceil(n*.52),rest=n-outer,middle=n<25?rest:Math.ceil(rest*.68);
 return i<outer?[1.04,outer,i]:i<outer+middle?[n<25?.5:.7,middle,i-outer]:[.33,rest-middle,i-outer-middle]
}
export function candles(n,v){
 return Array.from({length:n},(_,i)=>{
  const [r,m,j]=ring(i,n),a=j/m*Math.PI*2+(r>.9?.32:.75);
  return {i,z:Math.sin(a)*r,...project([Math.cos(a)*r,TOP,Math.sin(a)*r],v)}}).sort((a,b)=>a.z-b.z)
}
function flame(c,x,y,k,t,i,night,power){
 const s=k*.105*power,w=1+.07*Math.sin(t*9+i*2.1)+.05*Math.sin(t*23+i),lean=s*.16*Math.sin(t*5+i*1.7),h=s*3.5*w;
 c.save();c.translate(x,y);
 let g=c.createRadialGradient(0,-h*.4,0,0,-h*.4,k*(night?.62:.34)*power);g.addColorStop(0,night?'#ffb04c88':'#fff1b0aa');g.addColorStop(.35,night?'#ff8a2a33':'#fff1b044');g.addColorStop(1,'#ff8a2a00');
 c.fillStyle=g;c.fillRect(-k,-k-h,k*2,k*2+h);
 const drop=q=>{c.beginPath();c.moveTo(lean,-h*q);c.bezierCurveTo(s*.35*q+lean*.6,-h*.62*q,s*q,-h*.34*q,s*.82*q,-h*.16*q);c.bezierCurveTo(s*.6*q,h*.05*q,-s*.6*q,h*.05*q,-s*.82*q,-h*.16*q);c.bezierCurveTo(-s*q,-h*.34*q,-s*.35*q+lean*.6,-h*.62*q,lean,-h*q);c.fill()};
 g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#ff7a1c');g.addColorStop(.35,'#ff9d2b');g.addColorStop(1,'#ff5a1fcc');c.fillStyle=g;drop(1);
 g=c.createLinearGradient(0,0,0,-h*.72);g.addColorStop(0,'#fff6cf');g.addColorStop(.6,'#ffe27a');g.addColorStop(1,'#ffc14a');c.fillStyle=g;drop(.68);
 c.restore()
}
function smoke(c,x,y,k,q,i){
 if(q<=0||q>=1)return;c.save();c.strokeStyle='rgba(150,160,160,'+(.5*(1-q))+')';c.lineCap='round';c.lineWidth=k*.035*(1+q*2);c.beginPath();
 for(let j=0;j<=14;j++){const u=j/14*q,yy=y-u*k*1.5,xx=x+Math.sin(u*9+i+q*4)*k*.09*u*2.2;j?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();c.restore()
}
/** `out` is the time in seconds since the candles were blown out, or null while they burn. */
export function draw(c,{view,night,art,issue,n,ru,t=0,out=null}){
 const v=views[view],ink=night?'#fbf3e0':'#0f2d36',soft=night?'#a9cbc9':'#5a4310';
 c.setTransform(1,0,0,1,0,0);c.drawImage(art[view],0,0,v.w,v.h);
 const all=candles(n,v);
 if(night&&out!==null){c.fillStyle='rgba(4,20,27,'+.42*Math.min(1,out)+')';c.fillRect(0,0,v.w,v.h)}
 for(const p of all){
  // a small contact shadow, then the candle sprite, 1.437 world units high
  c.fillStyle=night?'#3a120a66':'#7a1e0c55';c.beginPath();c.ellipse(p.x+p.k*.03,p.y,p.k*.10,p.k*.04,0,0,7);c.fill();
  const h=1.437*p.k,w=h*160/440;c.drawImage(art['candle'+p.i%3],p.x-w/2,p.y-h*(1.16/1.437),w,h);
  const tip=p.y-.885*p.k*.965,q=out===null?null:out-p.i*.045;
  if(q===null||q<.12)flame(c,p.x,tip,p.k,t,p.i,night,q===null?1:Math.max(.05,1-q/.12));else smoke(c,p.x,tip,p.k,(q-.1)/1.7,p.i)
 }
 if(!issue)return;
 const tall=view==='tall',x=tall?70:84,width=tall?v.w-140:700;let y=tall?150:210;
 c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle=ink;
 let size=tall?104:112;c.font='500 '+size+'px Unbounded, Verdana, sans-serif';const big=age(n,ru);while(c.measureText(big).width>width){size-=4;c.font='500 '+size+'px Unbounded, Verdana, sans-serif'}
 c.fillText(big,x-4,y);y+=tall?70:84;
 const fs=tall?43:46,lh=fs*1.24;c.font='600 '+fs+'px Onest, sans-serif';
 for(const line of wrap(issue.title,width,tall?2:5,s=>c.measureText(s).width)){c.fillText(line,x,y);y+=lh}
 y+=tall?0:14;c.fillStyle=soft;let m=tall?25:27;const name=issue.repo+' #'+issue.n,mono=s=>c.font='600 '+s+'px "Martian Mono", Menlo, monospace';mono(m);while(c.measureText(name).width>width&&m>15)mono(--m);
 c.fillText(name,x,y);y+=tall?38:44;c.font='500 '+(tall?26:28)+'px Onest, sans-serif';
 const since=ru?'Открыта '+longDay(issue.day,true):'Open since '+longDay(issue.day);const info=count(issue,ru);
 if(tall)c.fillText(info?since+' · '+(c.measureText(since+' · '+info).width>width?info.split(',')[0]:info):since,x,y);else{c.fillText(since,x,y);if(info)c.fillText(info,x,y+38)}
}
