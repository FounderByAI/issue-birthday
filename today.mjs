#!/usr/bin/env node
// Prints ready posts for a day: node today.mjs [2026-12-31] [--lang ru]
import {born,iso,normalize,post,query,valid} from './birthday.mjs';
const args=process.argv.slice(2),l=args.indexOf('--lang'),lang=l<0?'en':args.splice(l,2)[1],date=args[0]||iso(new Date()),ru=lang==='ru';
if(!valid(date)||args.length>1||!['ru','en'].includes(lang)){console.error('Usage: node today.mjs [YYYY-MM-DD] [--lang ru|en]');process.exit(2)}
const token=process.env.GITHUB_TOKEN;
for(const n of [1,3,5,10,15]){
 const day=born(date,n);if(!day)continue;
 const res=await fetch('https://api.github.com/'+query(day),{signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json',...(token?{Authorization:'Bearer '+token}:{})}});
 if(!res.ok){console.error('GitHub HTTP '+res.status);process.exitCode=1;break}
 const best=normalize((await res.json()).items)[0];
 if(best)console.log(post(best,n,ru)+'\n')
}
