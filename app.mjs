import {$,esc,tr,ru,copy,icon,shell,params,status as say} from './ui.mjs';
import {api,githubError} from './api.mjs';
import {FIRST,age,born,cardParams,count,iso,link,longDay,normalize,post,query,readLink,valid,years} from './birthday.mjs';
import {draw,views} from './card.mjs';
import {saved} from './example.mjs';
shell('Issue Birthday','issue-birthday');
const text={find:tr('Find issues','Найти'),ownhead:tr('Card for a particular issue','Открытка для своей задачи'),owntext:tr('Paste a link to any open issue that is at least a year old.','Вставьте ссылку на любую открытую задачу старше года.'),
 about:tr('Read-only GitHub search. Nothing is posted to the issues.','Только поиск GitHub. В сами задачи ничего не пишется.')};
for(const [id,value] of Object.entries(text))$(id).textContent=value;
$('own').lastElementChild.textContent=tr('Make a card','Сделать открытку');$('link').setAttribute('aria-label',tr('Issue link','Ссылка на задачу'));
$('date').setAttribute('aria-label',tr('Date','Дата'));$('ages').setAttribute('aria-label',tr('Age','Возраст'));
$('save').innerHTML=icon('save')+tr('Save PNG','Скачать PNG');$('text').innerHTML=icon('doc')+tr('Copy post','Копировать пост');$('share').innerHTML=icon('share')+tr('Share','Ссылка');
const root=new URL(location.href).searchParams,today=iso(new Date());
const dark=matchMedia('(prefers-color-scheme:dark)'),still=matchMedia('(prefers-reduced-motion:reduce)');
let date=valid(root.get('date')||'')?root.get('date'):today,n=Math.min(40,Math.max(1,parseInt(root.get('years'),10)||5)),view=['wide','tall'].includes(root.get('shape'))?root.get('shape'):innerWidth<=760?'tall':'wide';
let items=[],issue=null,candles=n,out=null,art={},controller=new AbortController();
const light=(state)=>{$('gate').dataset.state=state},status=(t,s)=>{say(t);light(s)};
const oldest=()=>Math.min(40,Math.max(1,+date.slice(0,4)-FIRST));
function resetSearch(){
 controller.abort();controller=new AbortController();
 items=[];none();$('list').replaceChildren();$('heading').textContent='';$('count').textContent='';$('ownsay').textContent='';
 params({date,years:n,issue:null,mode:null});
 return controller.signal
}
function form(){
 n=Math.min(n,oldest());$('date').value=date;
 $('ages').innerHTML=Array.from({length:oldest()},(_,i)=>'<option value="'+(i+1)+'"'+(i+1===n?' selected':'')+'>'+years(i+1,ru)+'</option>').join('')
}
$('date').onchange=()=>{if(valid($('date').value)){date=$('date').value;form();resetSearch();status(tr('Select Find issues to search this date.','Нажмите «Найти» для этой даты.'),'idle')}};
$('ages').onchange=()=>{n=+$('ages').value;search()};

// Drawing. The candles flicker only while the card is on screen.
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function scene(){
 const s=dark.matches?'night':'day',names=['wide','tall','candle0','candle1','candle2'],list=await Promise.all(names.map(x=>load('./art/'+x+'-'+s+'.webp')));
 if(s!==(dark.matches?'night':'day'))return;
 art={night:dark.matches,...Object.fromEntries(names.map((x,i)=>[x,list[i]]))};paint();$('save').disabled=!issue
}
const seconds=()=>performance.now()/1000;
const options=()=>({view,night:art.night,art,issue,n:candles,ru,t:still.matches?0:seconds(),out:out===null?null:still.matches?9:seconds()-out});
function paint(){if(art.wide)draw($('card').getContext('2d'),options())}
let visible=true,last=0;
new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe($('card'));
(function tick(now=0){if(visible&&!still.matches&&!document.hidden&&now-last>38&&(out===null||seconds()-out<4)){last=now;paint()}requestAnimationFrame(tick)})();
function shape(){const c=$('card');c.width=views[view].w;c.height=views[view].h;c.className='v-'+view;paint()}
$('shape').innerHTML='<legend hidden>'+tr('Shape','Формат')+'</legend>'+[['wide',tr('Wide','Широкая')],['tall',tr('Tall','Высокая')]].map(([v,t])=>'<label><input type="radio" name="shape" value="'+v+'"'+(v===view?' checked':'')+'><span>'+t+'</span></label>').join('');
$('shape').onchange=e=>{view=e.target.value;shape();params({shape:view})};
dark.addEventListener('change',scene);
function blow(){out=out===null?seconds():null;label();paint()}
const label=()=>{$('blow').textContent=out===null?tr('Blow out','Задуть свечи'):tr('Light again','Зажечь снова')};
$('blow').onclick=$('card').onclick=blow;
$('own').onsubmit=e=>{e.preventDefault();own(readLink($('link').value))};

function choose(x,years_,standalone=false){
 issue=x;candles=years_;out=null;label();paint();
 for(const el of document.querySelectorAll('.issue'))el.setAttribute('aria-current',el.dataset.id===x.repo+'#'+x.n);
 $('card').setAttribute('aria-label',years(candles,ru)+'. '+x.title+'. '+x.repo+' #'+x.n);
 for(const id of ['save','text','share'])$(id).disabled=false;
 $('save').disabled=!art.wide;
 params(cardParams(x,date,years_,standalone))
}
function none(){issue=null;candles=n;out=null;label();paint();$('card').setAttribute('aria-label',years(n,ru));for(const id of ['save','text','share'])$(id).disabled=true}
function list(total){
 $('heading').textContent=tr('Opened on ','Созданы ')+longDay(born(date,n),ru);
 $('count').textContent=items.length?tr(total.toLocaleString('en-US')+' issues from that day are still open. These have the most reactions.','С того дня открыты до сих пор: '+total.toLocaleString('ru-RU')+'. Здесь те, что собрали больше всего реакций.'):tr('Nothing from that day is still open.','С того дня ничего не осталось открытым.');
 $('list').replaceChildren(...items.map(x=>{
  const el=document.createElement('div');el.className='issue';el.dataset.id=x.repo+'#'+x.n;
  el.innerHTML='<button type="button"><b>'+esc(x.title)+'</b><span>'+esc(count(x,ru))+'</span></button><a target="_blank" rel="noopener" href="'+esc(link(x))+'">'+esc(x.repo+' #'+x.n)+' ↗</a>';
  el.firstChild.onclick=()=>{choose(x,n);$('gate').scrollIntoView({behavior:still.matches?'auto':'smooth',block:'start'})};return el}))
}
async function search(first=''){
 const signal=resetSearch();
 const day=born(date,n);
 if(!day){items=[];none();$('list').replaceChildren();$('count').textContent='';$('heading').textContent=tr('No such day','Такого дня нет');status(tr('There was no '+date.slice(5)+' that year. Pick another age.','В том году не было этого дня. Выберите другой возраст.'),'bad');return}
 status(tr('Searching GitHub…','Ищу на GitHub…'),'busy');candles=n;paint();
 try{
  const data=await api(query(day),signal);if(signal.aborted)return;
  items=normalize(data.items).slice(0,12);list(data.total_count);
  const wanted=first&&items.find(x=>x.repo+'#'+x.n===first);
  if(first&&!wanted&&readLink(first)){await own(readLink(first),true);return}
  if(items.length)choose(wanted||items[0],n);else none();
  status(!items.length?tr('No open issues found for this day.','Открытых задач за этот день нет.'):date===today?tr('Birthday today.','День рождения сегодня.'):tr('Birthday on ','День рождения ')+longDay(date,ru)+'.',items.length?'ok':'idle')
 }catch(err){
  if(signal.aborted)return;
  if(!items.length){date=saved.date;n=saved.years;form();items=saved.items;list(saved.total);choose(items[0],n);status(githubError(err,tr)+tr(' Showing a saved example.',' Показываю сохранённый пример.'),'bad')}
  else status(githubError(err,tr),'bad')
 }
}
async function own(l,quiet=false){
 const tell=(t,s)=>{if(!quiet)$('ownsay').textContent=t;status(t,s)};
 if(!l){tell(tr('Paste a link like github.com/owner/repo/issues/1.','Нужна ссылка вида github.com/owner/repo/issues/1.'),'bad');return}
 if(!quiet){date=today;form()}
 const signal=resetSearch();tell(tr('Loading the issue…','Загружаю задачу…'),'busy');
 try{
  const raw=await api('repos/'+l.repo+'/issues/'+l.n,signal);if(signal.aborted)return;
  if(raw.pull_request){tell(tr('This is a pull request, not an issue.','Это pull request, а не задача.'),'bad');return}
  if(raw.state!=='open'){tell(tr('This issue is already closed. No candles for it.','Эта задача уже закрыта. Свечи не понадобятся.'),'bad');return}
  const [x]=normalize([raw]),old=x?age(x.day,quiet?date:today):0;
  if(!x||old<1){tell(tr('This issue is not a year old yet.','Этой задаче ещё нет года.'),'bad');return}
  n=Math.min(old,40);form();choose(x,n,true);if(!quiet)$('gate').scrollIntoView({behavior:still.matches?'auto':'smooth',block:'start'});
  tell(tr('Open for ','Открыта уже ')+years(old,ru)+'.','ok');$('ownsay').textContent=''
 }catch(err){if(!signal.aborted)tell(githubError(err,tr),'bad')}
}
$('search').onsubmit=e=>{e.preventDefault();if(valid($('date').value)){date=$('date').value;n=Math.min(+$('ages').value,oldest());form();search()}};
$('save').onclick=()=>{
 if(!issue||!art.wide)return;
 const filename=issue.repo.replace('/','-')+'-'+issue.n+'-'+candles+'.png';
 paint();$('card').toBlob(b=>{if(!b){status(tr('Could not export PNG.','Ошибка экспорта PNG.'),'bad');return}
 const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)},'image/png')};
$('text').onclick=()=>copy(post(issue,candles,ru));
$('share').onclick=()=>copy(location.href);
form();label();none();shape();
Promise.all(['500 60px Unbounded','600 40px Onest','600 20px "Martian Mono"'].map(f=>document.fonts.load(f,'Aя1'))).then(paint);
scene().catch(()=>status(tr('Card images could not be loaded. Please reload.','Не удалось загрузить изображения открытки. Обновите страницу.'),'bad'));
const requested=readLink(root.get('issue')||'');
if(requested&&root.get('mode')==='single')own(requested,true);
else search(root.get('issue')||'');
