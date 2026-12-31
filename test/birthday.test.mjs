import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {age,born,cardParams,count,iso,link,longDay,normalize,post,query,readLink,valid,wrap,years} from '../birthday.mjs';
import {candles,project,views} from '../card.mjs';
import {saved} from '../example.mjs';
test('finds the day of birth and knows leap years',()=>{
 assert.equal(born('2026-12-31',5),'2021-12-31');assert.equal(born('2028-02-29',4),'2024-02-29');
 assert.equal(born('2028-02-29',3),null);assert.equal(born('2026-02-30',1),null);assert.equal(born('2026-01-01',18),null);assert.equal(born('2026-01-01',0),null);
 assert.ok(!valid('2026-13-01')&&!valid('1')&&valid('2024-02-29'))
});
test('counts full years only',()=>{
 assert.equal(age('2021-12-31','2026-12-31'),5);assert.equal(age('2021-12-31','2026-12-30'),4);assert.equal(age('2024-02-29','2025-02-28'),0);assert.equal(age('2024-02-29','2025-03-01'),1)
});
test('calendar uses UTC at both sides of midnight',()=>{
 assert.equal(iso(new Date('2026-12-30T19:00:00-08:00')),'2026-12-31');
 assert.equal(iso(new Date('2027-01-01T04:00:00+09:00')),'2026-12-31');
});
test('a pasted issue keeps its own age and identity in the shared URL',()=>{
 const item={repo:'demo/app',n:12,day:'2015-12-15'},date='2026-12-31';
 const params=cardParams(item,date,age(item.day,date),true);
 assert.deepEqual(params,{issue:'demo/app#12',date,years:11,mode:'single'});
 assert.equal(cardParams(item,date,5).mode,null);
});
const raw=(o={})=>({repository_url:'https://api.github.com/repos/o/r',number:7,title:' Hi ',state:'open',created_at:'2021-12-31T10:00:00Z',comments:2,reactions:{total_count:1},...o});
test('keeps open issues and drops everything else',()=>{
 assert.deepEqual(normalize([raw()]),[{repo:'o/r',n:7,title:'Hi',day:'2021-12-31',comments:2,reactions:1}]);
 assert.equal(normalize([raw({pull_request:{}}),raw({state:'closed'}),raw({repository_url:'https://evil.test/o/r'}),raw({title:' '}),raw({number:'1'}),raw({created_at:'x'})]).length,0);
 const q=new URLSearchParams(query('2021-12-31').split('?')[1]).get('q');for(const part of ['is:issue','is:open','is:public','created:2021-12-31'])assert.ok(q.includes(part))
});
test('reads issue links',()=>{
 for(const s of ['https://github.com/o/r/issues/7','github.com/o/r/issues/7#issuecomment-1',' o/r#7 '])assert.deepEqual(readLink(s),{repo:'o/r',n:7},s);
 for(const s of ['','https://github.com/o/r/pull/7','https://github.com.evil.test/o/r/issues/7','../x#1','o/r#0'])assert.equal(readLink(s),null,s)
});
test('texts agree with numbers in both languages',()=>{
 assert.deepEqual([1,2,5,11,21,22,112].map(n=>years(n,true)),['1 год','2 года','5 лет','11 лет','21 год','22 года','112 лет']);assert.equal(years(1),'1 year');
 assert.equal(count({reactions:1,comments:0}),'1 reaction');assert.equal(count({reactions:0,comments:0}),'');assert.equal(count({reactions:22,comments:11},true),'22 реакции, 11 комментариев');
 assert.equal(longDay('2021-12-31'),'31 December 2021');assert.equal(longDay('2021-12-31',true),'31 декабря 2021');
 const x=normalize([raw()])[0];assert.equal(post(x,5),'Open for 5 years: “Hi”\no/r #7, opened on 31 December 2021.\n1 reaction, 2 comments.\nhttps://github.com/o/r/issues/7');
 assert.ok(!post(x,5,true).includes('..'))
});
test('wraps long titles, long words and limits lines',()=>{
 const w=s=>s.length;assert.deepEqual(wrap('one two three',7,5,w),['one two','three']);
 for(const s of ['a'.repeat(50),'aa '+'b'.repeat(30)+' cc','x'])for(const l of wrap(s,10,3,w))assert.ok(l.length<=10,l);
 const cut=wrap('one two three four',5,2,w);assert.equal(cut.length,2);assert.ok(cut[1].endsWith('…'))
});
test('every candle stands on the cake, back to front',()=>{
 for(const v of Object.values(views))for(let n=1;n<=40;n++){
  const list=candles(n,v);assert.equal(list.length,n);const c=project([0,1.945,0],v);
  for(const p of list)assert.ok(Math.abs(p.x-c.x)<p.k*1.1&&Math.abs(p.y-c.y)<p.k*.5&&p.y-p.k>0);
  assert.ok(list.every((p,i)=>!i||p.z>=list[i-1].z))
 }
});
test('saved example is a real anniversary and the page names every file it uses',async()=>{
 assert.equal(saved.items.length,12);for(const x of saved.items){assert.equal(x.day,born(saved.date,saved.years));assert.match(link(x),/^https:\/\/github\.com\//)}
 for(const s of ['day','night'])for(const f of ['wide','tall','candle0','candle1','candle2'])assert.ok((await readFile(new URL('../art/'+f+'-'+s+'.webp',import.meta.url))).length>1000)
})
