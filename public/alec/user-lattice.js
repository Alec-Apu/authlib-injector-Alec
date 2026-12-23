import {mountDotText} from './lattice/dom/dottext.js';
import {mountProgress,mountSwitch,mountTabs} from './lattice/dom/controls.js';
import {mountCommands} from './lattice/dom/command.js';
import {mountCursor} from './lattice/dom/cursor.js?v=20261101-sidebar-1';


const root=document.documentElement;
let themeSwitch;
function syncTheme(){
 const dark=document.body.classList.contains('dark-mode');
 // Lattice canvas primitives resolve their palette from the root.
 for(const [key,value] of Object.entries(dark ? {ink:'#ededed',text:'#ededed','text-dim':'#b3b3b3',bg:'#101010','bg-2':'#181818'} : {ink:'#252525',text:'#252525','text-dim':'#595959',bg:'#f6f6f6','bg-2':'#ffffff'})) root.style.setProperty('--'+key,value);
 root.style.setProperty('--hot','#ff7236');
 root.style.colorScheme=dark?'dark':'light';
 themeSwitch?.set(dark,{quiet:true});
}
syncTheme();new MutationObserver(syncTheme).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('click',e=>{if(e.target.closest?.('#toggle-dark-mode a'))e.preventDefault();},true);
const themeHost=document.querySelector('#toggle-dark-mode');
if(themeHost){
 const original=themeHost.querySelector('a');
 const button=document.createElement('button');button.type='button';button.className='lx-switch lattice-theme-toggle';button.setAttribute('aria-label','深色模式');button.setAttribute('aria-checked',String(document.body.classList.contains('dark-mode')));button.title='切换深色模式';button.innerHTML='<span class="lx-switch__track" aria-hidden="true"></span>';
 themeHost.append(button);themeSwitch=mountSwitch(button);
 button.addEventListener('switch:change',()=>{if(themeSwitch.on!==document.body.classList.contains('dark-mode'))original.click();});
}
const wordmark=document.querySelector('.lattice-wordmark');
if(wordmark)mountDotText(wordmark,{pitch:4,color:'--text-dim'});
const patterns=[['00100','01110','11111','01110','00100'],['10101','01110','11111','01110','10101'],['01110','10001','10101','10001','01110'],['11111','10001','10101','10001','11111']];
document.querySelectorAll('.sidebar .nav-icon').forEach((icon,n)=>{
 if(icon.classList.contains('right'))return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 21 21');svg.setAttribute('aria-hidden','true');svg.classList.add('nav-icon','lx-icon');
 patterns[n%patterns.length].forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1'){const c=document.createElementNS(svg.namespaceURI,'circle');c.setAttribute('cx',2+x*4);c.setAttribute('cy',2+y*4);c.setAttribute('r','1.25');svg.append(c);}}));icon.replaceWith(svg);
});
const commands=[...document.querySelectorAll('.sidebar a[href]')].filter(a=>!a.getAttribute('href').endsWith('#')).map((a,i)=>({id:'nav'+i,key:String(i+1).padStart(2,'0'),en:a.textContent.trim(),run:()=>location.assign(a.href)}));
const palette=mountCommands(commands);
const dialog=document.querySelector('.lx-cmd');dialog.setAttribute('aria-label','快捷导航');
const input=dialog.querySelector('input');input.placeholder='搜索页面或功能';input.setAttribute('aria-label','搜索页面或功能');
dialog.querySelector('.lx-cmd__key').textContent='Ctrl K';
dialog.querySelector('.lx-cmd__foot').innerHTML='<span>↑↓ 选择</span><span>Enter 前往</span><span>Esc 关闭</span>';
const nav=document.querySelector('.main-header');
const command=document.createElement('button');command.type='button';command.className='lx-btn lx-btn--ghost lattice-command';command.innerHTML='快捷导航 <kbd>Ctrl K</kbd>';command.addEventListener('click',palette.open);nav.querySelector('.navbar-nav')?.after(command);
// Sidebar keeps the free point cursor; other controls retain outline attraction.
document.querySelector('.main-sidebar')?.setAttribute('data-no-halo','');
mountCursor();
const progressMounted=new WeakMap();let scoreNode,scoreText,scoreApi;
function enhanceUsage(){
 document.querySelectorAll('#usage-box .progress').forEach(el=>{
  const bar=el.querySelector('.progress-bar');if(!bar)return;
  const value=parseFloat(bar.style.width)/100||0;
  if(!progressMounted.has(el)){
   el.classList.add('lx-progress');
   const label=el.closest('.info-box').querySelector('.info-box-text').textContent;
   el.setAttribute('aria-label',label+'使用比例');
   const api=mountProgress(el);progressMounted.set(el,api);
  }
  progressMounted.get(el).set(value);
  el.setAttribute('aria-valuenow',String(Number((value*100).toFixed(4))));
  el.setAttribute('aria-valuetext',el.closest('.info-box').querySelector('.info-box-number').textContent.trim());
 });
 const score=document.querySelector('#usage-box [data-target="#modal-score-instruction"]');
 if(score){
  const text=score.textContent.trim();
  score.setAttribute('role','button');score.tabIndex=0;
  score.setAttribute('aria-label','当前积分 '+text+'，查看积分说明');
  if(scoreNode!==score){
   scoreNode=score;scoreText=text;
   const dots=document.createElement('span');dots.className='score-dots';dots.textContent=text;
   dots.setAttribute('aria-hidden','true');score.after(dots);
   const pitch=Math.min(6,Math.max(3.5,(score.parentElement.clientWidth-24)/(Math.max(1,text.length)*6)));
   scoreApi=mountDotText(dots,{pitch,color:'--ink'});
   score.classList.add('lattice-score-enhanced');
   const place=()=>{dots.style.top=score.offsetTop+'px';};place();new ResizeObserver(place).observe(score.parentElement);
   score.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();score.click();}});
  }else if(text!==scoreText){scoreText=text;scoreApi.set(text);}

 }
}
let pending=false;
const usage=document.querySelector('#usage-box');
if(usage){new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;enhanceUsage();});}}).observe(usage,{childList:true,subtree:true,characterData:true});enhanceUsage();}

// Decorate existing React controls without replacing their state or action handlers.
const tabMounts=new WeakMap();
function enhanceUserControls(){
 const headers=[...document.querySelectorAll('.content .card-header')].filter(el=>el.querySelector('.card-title'));
 headers.forEach((el,index)=>el.dataset.latticeStep=String(index+1).padStart(2,'0'));
 document.querySelectorAll('.content [role=tablist]').forEach(list=>{
  const tabs=[...list.querySelectorAll('[role=tab]')];if(!tabs.length)return;
  const active=Math.max(0,tabs.findIndex(el=>el.classList.contains('active')));
  if(!tabMounts.has(list)){
   list.classList.add('lx-tabs');
   tabs.forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
   tabMounts.set(list,mountTabs(list));
  }else if(tabMounts.get(list).index!==active)tabMounts.get(list).select(active);
 });
 document.querySelectorAll('#closet-list [data-toggle=dropdown]').forEach(el=>{
  if(el.dataset.latticeAccessible)return;
  el.dataset.latticeAccessible='true';el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','材质操作');
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});
 });
 document.querySelectorAll('input.form-control').forEach(el=>{
  if(el.labels?.length||el.hasAttribute('aria-label'))return;
  const name=el.closest('.form-group')?.querySelector('label')?.textContent.trim()||el.getAttribute('placeholder')||({nickname:'昵称',email:'邮箱',password:'当前密码'}[el.name]);
  if(name)el.setAttribute('aria-label',name);
 });
}
let controlsPending=false;
const content=document.querySelector('section.content');
if(content){
 new MutationObserver(()=>{if(!controlsPending){controlsPending=true;queueMicrotask(()=>{controlsPending=false;enhanceUserControls();});}}).observe(content,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 enhanceUserControls();
}
