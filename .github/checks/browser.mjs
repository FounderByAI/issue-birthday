import {chromium, firefox, webkit} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const name=process.env.BROWSER || 'chromium';
const engine={chromium,firefox,webkit}[name];
console.log('Browser:',name);
const browser=await engine.launch({executablePath:name==='chromium'?process.env.CHROME_PATH:undefined,headless:true});
await mkdir('views',{recursive:true});
const item=(n,o={})=>({repository_url:'https://api.github.com/repos/example/app',number:n,title:'Demo issue '+n,state:'open',created_at:'2021-03-04T10:00:00Z',comments:n,reactions:{total_count:9-n},...o});
try{
 for(const width of [1240,375]){
  const page=await browser.newPage({viewport:{width,height:900},locale:'en-US',colorScheme:width===375?'dark':'light',acceptDownloads:true}),errors=[];let fail=false;
  page.setDefaultTimeout(12000);page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(['warning','error'].includes(msg.type())&&!fail)errors.push(msg.text())});
  await page.route('https://api.github.com/**',r=>{
   const url=r.request().url();if(fail)return r.fulfill({status:403,json:{}});
   if(url.includes('/search/'))return r.fulfill({json:{total_count:2,items:[item(1),item(2)]}});
   return r.fulfill({json:item(8,url.endsWith('/9')?{state:'closed'}:{created_at:'2015-01-01T00:00:00Z'})})});
  const text=id=>page.locator('#'+id).innerText(),status=re=>page.waitForFunction(s=>new RegExp(s).test(document.getElementById('status').textContent),re);
  const shot=async name=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'page overflow');await page.screenshot({path:'views/'+engine.name()+'-'+width+'-'+name+'.png'})};
  await page.goto('http://127.0.0.1:8147/?date=2026-03-04');assert.equal(await page.title(),'Issue Birthday');
  await status('Birthday on 4 March 2026');assert.match(await text('heading'),/4 March 2021/);
  assert.equal(await page.locator('#card').getAttribute('aria-label'),'5 years. Demo issue 1. example/app #1');await page.waitForTimeout(400);await shot('home');
  await page.getByText('Demo issue 2').click();assert.match(await page.locator('#card').getAttribute('aria-label'),/Demo issue 2/);
  const download=page.waitForEvent('download');await page.locator('#save').click();const file=await download;assert.equal(file.suggestedFilename(),'example-app-2-5.png');assert.equal(await file.failure(),null);
  await page.locator('#blow').click();assert.equal(await text('blow'),'Light again');
  await page.locator('#link').fill('https://github.com/example/app/issues/9');await page.keyboard.press('Enter');await status('already closed');
  await page.locator('#link').fill('https://github.com/example/app/issues/8');await page.keyboard.press('Enter');await status('Open for \\d+ years');
  const selected=await page.locator('#card').getAttribute('aria-label');
  assert.match(page.url(),/mode=single/);
  await page.reload();await status('Open for');
  assert.equal(await page.locator('#card').getAttribute('aria-label'),selected);
  await page.locator('#date').fill('2028-02-29');await page.locator('#ages').selectOption('3');await status('There was no 02-29');
  fail=true;await page.locator('#ages').selectOption('4');await status('saved example');assert.match(await page.locator('#card').getAttribute('aria-label'),/Portal 2/);
  fail=false;await page.locator('#lang').click();await page.locator('html[lang=ru]').waitFor();await status('Открыта уже');await shot('ru');
  assert.deepEqual(errors,[]);console.log(width+'px: OK');await page.close()
 }
}finally{await browser.close()}
