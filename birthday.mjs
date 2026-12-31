// Dates, search and texts. No browser code here, so the page, the terminal script and the tests share it.
import {repoOK} from './api.mjs';
export const FIRST=2009; // GitHub Issues opened that year
export const iso=d=>d.toISOString().slice(0,10);
export const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** The day an issue had to be opened to turn `years` on `date`. 29 February exists only in leap years. */
export function born(date,years){
 if(!valid(date)||!Number.isInteger(years)||years<1)return null;
 const s=(+date.slice(0,4)-years)+date.slice(4);
 return valid(s)&&+s.slice(0,4)>=FIRST?s:null
}
export function age(created,date){
 const n=+date.slice(0,4)-+created.slice(0,4);
 return date.slice(5)<created.slice(5)?n-1:n
}
export function cardParams(x,date,years,standalone=false){
 return {date,years,issue:x.repo+'#'+x.n,mode:standalone?'single':null}
}
export const query=day=>'search/issues?'+new URLSearchParams({q:'is:issue is:open is:public archived:false created:'+day,sort:'reactions',order:'desc',per_page:20});
export const link=x=>'https://github.com/'+x.repo+'/issues/'+x.n;
export function normalize(items){
 const out=[];
 for(const x of items){
  const repo=x.repository_url?.replace('https://api.github.com/repos/','')||'';
  if(!repoOK(repo)||!Number.isSafeInteger(x.number)||x.pull_request||x.state&&x.state!=='open'||!/^\d{4}-\d\d-\d\dT/.test(x.created_at)||!String(x.title||'').trim())continue;
  out.push({repo,n:x.number,title:String(x.title).trim(),day:x.created_at.slice(0,10),comments:x.comments||0,reactions:x.reactions?.total_count||0})
 }
 return out
}
export function readLink(text){
 const m=text.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+)(?:[/?#].*)?$/i)||text.trim().match(/^([\w.-]+\/[\w.-]+)#(\d+)$/);
 return m&&repoOK(m[1])&&Number.isSafeInteger(+m[2])&&+m[2]>0?{repo:m[1],n:+m[2]}:null
}
export const plural=(n,one,few,many)=>{const a=n%10,b=n%100;return a===1&&b!==11?one:a>1&&a<5&&(b<12||b>14)?few:many};
export const years=(n,ru)=>n+' '+(ru?plural(n,'год','года','лет'):n===1?'year':'years');
export const count=(x,ru)=>{
 const f=n=>n.toLocaleString(ru?'ru-RU':'en-US'),out=[];
 if(x.reactions)out.push(f(x.reactions)+' '+(ru?plural(x.reactions,'реакция','реакции','реакций'):x.reactions===1?'reaction':'reactions'));
 if(x.comments)out.push(f(x.comments)+' '+(ru?plural(x.comments,'комментарий','комментария','комментариев'):x.comments===1?'comment':'comments'));
 return out.join(', ')
};
export const longDay=(s,ru)=>new Date(s+'T00:00:00Z').toLocaleDateString(ru?'ru-RU':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(/ г\.$/,'');
export function post(x,n,ru){
 const c=count(x,ru);
 return (ru?years(n,ru)+' открыта: «'+x.title+'»\n'+x.repo+' #'+x.n+', создана '+longDay(x.day,ru)
  :'Open for '+years(n)+': “'+x.title+'”\n'+x.repo+' #'+x.n+', opened on '+longDay(x.day))+'.'+(c?'\n'+c[0].toUpperCase()+c.slice(1)+'.':'')+'\n'+link(x)
}
/** Breaks text into at most `max` lines for canvas. `width` measures a string. */
export function wrap(text,limit,max,width){
 const lines=[];let line='';
 for(let word of text.split(/\s+/)){
  while(width(word)>limit){let i=word.length;while(i>1&&width((line?line+' ':'')+word.slice(0,i))>limit)i--;if(line&&i<4){lines.push(line);line='';continue}lines.push((line?line+' ':'')+word.slice(0,i));line='';word=word.slice(i)}
  const next=line?line+' '+word:word;
  if(width(next)>limit){lines.push(line);line=word}else line=next
 }
 if(line)lines.push(line);
 if(lines.length<=max)return lines;
 let last=lines[max-1];while(last&&width(last+'…')>limit)last=last.slice(0,-1);
 return [...lines.slice(0,max-1),last.trimEnd()+'…']
}
