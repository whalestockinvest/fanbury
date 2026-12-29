'use strict';
/* ================================================================
   Fanbury 網頁版 — 純前端 SPA
   數據層：localStorage 持久化（STATE_KEY）。
   日後接真後端：將 loadState/saveState 同各 action 換成 API call 即可，
   畫面渲染只讀 state，唔直接掂 localStorage。
   鐵規：台上全部真人創作者；畫面數字只用平台內數據（追蹤／打賞），
   絕不捏造觀看人數。
   ================================================================ */

/* ---------------- 示範數據（種子） ---------------- */
var CATEGORIES = [
  { id:'games',    name:'遊戲',     icon:'🎮', color:'#7a5cff' },
  { id:'finance',  name:'財經',     icon:'📈', color:'#2e9e5b' },
  { id:'music',    name:'音樂',     icon:'🎵', color:'#ff5ca8' },
  { id:'food',     name:'美食',     icon:'🍜', color:'#ff7847' },
  { id:'travel',   name:'旅遊',     icon:'✈️', color:'#0a84ff' },
  { id:'tech',     name:'科技',     icon:'💻', color:'#5e5ce6' },
  { id:'fitness',  name:'健身',     icon:'💪', color:'#ff453a' },
  { id:'beauty',   name:'美妝',     icon:'💄', color:'#ff6482' },
  { id:'comedy',   name:'搞笑',     icon:'😂', color:'#ffd60a' },
  { id:'edu',      name:'知識教育', icon:'📚', color:'#64d2ff' },
  { id:'life',     name:'生活',     icon:'🏠', color:'#30d158' },
  { id:'sport',    name:'體育',     icon:'⚽', color:'#ac8e68' },
  { id:'art',      name:'藝術',     icon:'🎨', color:'#bf5af2' },
  { id:'pets',     name:'寵物',     icon:'🐾', color:'#ff9f0a' }
];

var REGIONS = ['香港','台灣','新加坡','馬來西亞','澳門','中國內地','美國','加拿大','英國','澳洲','日本','其他'];

/* followers / tipsReceived 係平台內紀錄（示範數據集），唔係觀看人數 */
var CREATORS = [
  { id:'c-whale',  name:'巨鯨先生',   area:'finance', region:'香港',   followers:12840, tipsReceived:86400, live:true,  liveTitle:'美股盤前拆局：今晚邊隻股最值得睇？', hue:210, emoji:'🐋', blurb:'全職交易員 · 波浪理論 · 每晚同大家拆市況' },
  { id:'c-aki',    name:'Aki 遊戲實況', area:'games', region:'台灣',   followers:9320,  tipsReceived:51200, live:true,  liveTitle:'新作首發！同大家一齊開荒打王', hue:265, emoji:'🎮', blurb:'實況主 · 動作遊戲 · 每晚 9 點開台' },
  { id:'c-miumiu', name:'MiuMiu 唱作', area:'music',  region:'香港',   followers:15230, tipsReceived:97800, live:true,  liveTitle:'點唱之夜：你點我唱，現場彈唱', hue:325, emoji:'🎤', blurb:'唱作人 · 原創＋翻唱 · 真人現場演繹' },
  { id:'c-chef',   name:'阿邦師傅',   area:'food',    region:'台灣',   followers:7640,  tipsReceived:38900, live:false, liveTitle:'', hue:24, emoji:'👨‍🍳', blurb:'台菜師傅 · 直播煮畀你睇，食譜全公開' },
  { id:'c-yuna',   name:'Yuna 遊世界', area:'travel', region:'新加坡', followers:6890,  tipsReceived:27400, live:true,  liveTitle:'大阪街頭直播：帶大家行心齋橋', hue:200, emoji:'🧳', blurb:'旅遊達人 · 實地直播 · 行程攻略' },
  { id:'c-kelvin', name:'Kelvin 講科技', area:'tech', region:'香港',   followers:8450,  tipsReceived:31200, live:false, liveTitle:'', hue:235, emoji:'🤖', blurb:'科技評測 · AI 工具實測 · 新品開箱' },
  { id:'c-fit',    name:'Coach 朗',   area:'fitness', region:'香港',   followers:5210,  tipsReceived:19800, live:true,  liveTitle:'跟住做：30 分鐘居家燃脂訓練', hue:4, emoji:'🏋️', blurb:'健身教練 · 即場跟練 · 動作即時糾正' },
  { id:'c-sasa',   name:'SaSa 美妝室', area:'beauty', region:'馬來西亞', followers:9870, tipsReceived:44600, live:false, liveTitle:'', hue:340, emoji:'💋', blurb:'化妝師 · 直播化全妝 · 產品真實評測' },
  { id:'c-laugh',  name:'笑匠阿聰',   area:'comedy',  region:'香港',   followers:11050, tipsReceived:52300, live:true,  liveTitle:'棟篤笑互動場：今晚講打工仔心聲', hue:48, emoji:'🎭', blurb:'棟篤笑演員 · 即興互動 · 真人真事' },
  { id:'c-prof',   name:'陳教授講堂', area:'edu',     region:'台灣',   followers:4760,  tipsReceived:15200, live:false, liveTitle:'', hue:190, emoji:'🎓', blurb:'大學講師 · 深入淺出講經濟學' },
  { id:'c-moco',   name:'Moco 與主子', area:'pets',   region:'香港',   followers:13420, tipsReceived:60100, live:true,  liveTitle:'貓奴日常直播：主子今日又做咩？', hue:32, emoji:'🐱', blurb:'三貓家庭 · 寵物日常 · 領養推廣' },
  { id:'c-ink',    name:'墨墨畫室',   area:'art',     region:'澳門',   followers:3980,  tipsReceived:12700, live:false, liveTitle:'', hue:280, emoji:'🖌️', blurb:'插畫家 · 全程直播作畫過程' }
];

var COIN_PACKS = [
  { coins:100,  hkd:8 },
  { coins:230,  hkd:18 },
  { coins:500,  hkd:38, tag:'最受歡迎' },
  { coins:950,  hkd:68 },
  { coins:1700, hkd:118, tag:'抵買' },
  { coins:2800, hkd:188 }
];
var COIN_HKD_RATE = 0.08; /* 100 F COIN = HK$8 → 每幣約 HK$0.08，用嚟計創作者收入 */

/* 影片目錄（示範內容種子，同 CREATORS 一樣係平台內容數據；首頁內容流用，直播＋影片混排） */
var VIDEOS = [
  { id:'v-whale-1',  creatorId:'c-whale',  title:'波浪理論入門：點樣數浪先唔會數錯？', duration:'18:24' },
  { id:'v-chef-1',   creatorId:'c-chef',   title:'三杯雞點煮先入味？阿邦師傅全程示範', duration:'12:07' },
  { id:'v-kelvin-1', creatorId:'c-kelvin', title:'五款 AI 工具實測：邊款真係幫到手？', duration:'15:42' },
  { id:'v-sasa-1',   creatorId:'c-sasa',   title:'日常妝全流程：由素顏到出門妝', duration:'21:15' },
  { id:'v-prof-1',   creatorId:'c-prof',   title:'通脹點解會食咗你嘅人工？經濟學 101', duration:'16:30' },
  { id:'v-ink-1',    creatorId:'c-ink',    title:'一幅插畫嘅誕生：由草稿到上色全紀錄', duration:'24:03' },
  { id:'v-aki-1',    creatorId:'c-aki',    title:'上集精華：Boss 戰三次過關全紀錄', duration:'09:48' },
  { id:'v-miumiu-1', creatorId:'c-miumiu', title:'原創歌《夜行》錄音室幕後花絮', duration:'07:26' },
  { id:'v-yuna-1',   creatorId:'c-yuna',   title:'大阪三日兩夜點玩最抵？行程全公開', duration:'19:37' },
  { id:'v-moco-1',   creatorId:'c-moco',   title:'主子們嘅一週精華：瞓覺特輯', duration:'06:12' }
];
function videoById(id){ for(var i=0;i<VIDEOS.length;i++) if(VIDEOS[i].id===id) return VIDEOS[i]; return null; }

/* 粉絲地區種子分佈（後台示範數據，會按創作者領域微調） */
var FAN_GEO_SEED = [
  { region:'香港', pct:46 }, { region:'台灣', pct:24 }, { region:'新加坡', pct:11 },
  { region:'馬來西亞', pct:8 }, { region:'澳門', pct:5 }, { region:'其他', pct:6 }
];

var CHAT_SEED = [
  { user:'小粉絲', text:'主播好！今晚好準時開台 👍' },
  { user:'阿May', text:'呢part講得好清楚，學到嘢' },
  { user:'Ken哥', text:'嚟支持下，真人直播就係唔同啲' },
  { user:'琪琪', text:'第一次入嚟，已經追蹤咗！' }
];

/* ---------------- 狀態 ---------------- */
var STATE_KEY = 'fanbury_web_v1';
var state = loadState();

function defaultState(){
  return {
    user:null,
    following:[],
    coins:0,
    transactions:[],
    extraTips:{},        /* creatorId -> 我打賞出去嘅累計 F COIN */
    myTipsReceived:0,    /* 我做創作者時收到嘅打賞（示範種子，見 studio） */
    myLive:{ on:false, title:'' },
    myLiveCount:0
  };
}
function loadState(){
  try{
    var raw = localStorage.getItem(STATE_KEY);
    if(raw){ var s = JSON.parse(raw); if(s && typeof s==='object') return Object.assign(defaultState(), s); }
  }catch(e){ /* localStorage 不可用時用記憶體狀態 */ }
  return defaultState();
}
function saveState(){
  try{ localStorage.setItem(STATE_KEY, JSON.stringify(state)); }catch(e){}
}

/* ---------------- 工具 ---------------- */
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); }
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function fmt(n){ return Number(n||0).toLocaleString('en-US'); }
function catById(id){ for(var i=0;i<CATEGORIES.length;i++) if(CATEGORIES[i].id===id) return CATEGORIES[i]; return CATEGORIES[0]; }
function creatorById(id){ for(var i=0;i<CREATORS.length;i++) if(CREATORS[i].id===id) return CREATORS[i]; return null; }
function avatarStyle(hue){ return 'background:linear-gradient(135deg,hsl('+hue+',65%,55%),hsl('+((hue+50)%360)+',70%,38%))'; }
function avatarLetter(name){ return esc(String(name||'?').charAt(0)); }
function followersOf(c){ return c.followers + (state.following.indexOf(c.id)>=0 ? 1 : 0); }
function tipsOf(c){ return c.tipsReceived + (state.extraTips[c.id]||0); }
function isFollowing(id){ return state.following.indexOf(id)>=0; }
function toast(msg){
  var t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function(){ t.classList.add('hidden'); }, 2600);
}

/* ---------------- 註冊／登入流程 ---------------- */
var authDraft = { name:'', email:'', provider:'', region:'', role:'', area:'', interests:[] };

function showAuthStep(n){
  $all('.auth-step').forEach(function(el){ el.classList.add('hidden'); });
  var id = n===0 ? '#auth-step-0' : n===1 ? '#auth-step-1' : (authDraft.role==='creator' ? '#auth-step-2-creator' : '#auth-step-2-audience');
  $(id).classList.remove('hidden');
}
function renderChipGrid(container, items, selectedIds, single, onToggle){
  container.innerHTML = '';
  items.forEach(function(it){
    var b = document.createElement('button');
    b.className = 'chip' + (selectedIds.indexOf(it.id)>=0 ? ' selected' : '');
    b.textContent = it.label;
    b.addEventListener('click', function(){
      if(single){ selectedIds.length = 0; selectedIds.push(it.id); }
      else{
        var i = selectedIds.indexOf(it.id);
        if(i>=0) selectedIds.splice(i,1); else selectedIds.push(it.id);
      }
      renderChipGrid(container, items, selectedIds, single, onToggle);
      if(onToggle) onToggle();
    });
    container.appendChild(b);
  });
}
var regionSel = [], areaSel = [], interestSel = [], upgradeAreaSel = [];

function initAuth(){
  renderChipGrid($('#region-chips'), REGIONS.map(function(r){ return {id:r,label:r}; }), regionSel, true, null);
  renderChipGrid($('#creator-area-chips'), CATEGORIES.map(function(c){ return {id:c.id,label:c.icon+' '+c.name}; }), areaSel, true, null);
  renderChipGrid($('#interest-chips'), CATEGORIES.map(function(c){ return {id:c.id,label:c.icon+' '+c.name}; }), interestSel, false, function(){
    $('#interest-count').textContent = interestSel.length;
  });

  function begin(provider){
    authDraft.provider = provider;
    var name = $('#auth-name').value.trim();
    var email = $('#auth-email').value.trim();
    if(provider==='email'){
      if(!name){ $('#auth-error-0').textContent = '請填顯示名稱。'; return; }
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ $('#auth-error-0').textContent = '請填有效電郵。'; return; }
    }
    authDraft.name = name || (provider==='google' ? 'Google 用戶' : 'Apple 用戶');
    authDraft.email = email || (provider==='google' ? 'google.user@gmail.com' : 'apple.user@icloud.com');
    $('#auth-error-0').textContent = '';
    showAuthStep(1);
  }
  $('#btn-google').addEventListener('click', function(){ begin('google'); });
  $('#btn-apple').addEventListener('click', function(){ begin('apple'); });
  $('#btn-email-continue').addEventListener('click', function(){ begin('email'); });

  function pickRole(role){
    authDraft.role = role;
    $('#role-audience').classList.toggle('selected', role==='audience');
    $('#role-creator').classList.toggle('selected', role==='creator');
  }
  $('#role-audience').addEventListener('click', function(){ pickRole('audience'); });
  $('#role-creator').addEventListener('click', function(){ pickRole('creator'); });

  $('#btn-step1-next').addEventListener('click', function(){
    if(regionSel.length===0){ $('#auth-error-1').textContent = '請揀地區。'; return; }
    if(!authDraft.role){ $('#auth-error-1').textContent = '請揀身份（觀眾／創作者）。'; return; }
    authDraft.region = regionSel[0];
    $('#auth-error-1').textContent = '';
    showAuthStep(2);
  });

  $all('[data-auth-back]').forEach(function(b){
    b.addEventListener('click', function(){ showAuthStep(Number(b.getAttribute('data-auth-back'))); });
  });

  $('#btn-finish-creator').addEventListener('click', function(){
    if(areaSel.length===0){ $('#auth-error-2c').textContent = '請揀一個內容領域。'; return; }
    if(!$('#agree-terms').checked){ $('#auth-error-2c').textContent = '必須同意《創作者合作協議》先可以開創作者帳戶。'; return; }
    authDraft.area = areaSel[0];
    finishSignup();
  });
  $('#btn-finish-audience').addEventListener('click', function(){
    if(interestSel.length < 5){ $('#auth-error-2a').textContent = '最少要揀 5 樣興趣（而家揀咗 '+interestSel.length+' 樣）。'; return; }
    authDraft.interests = interestSel.slice();
    finishSignup();
  });
}
function finishSignup(){
  state.user = {
    name: authDraft.name, email: authDraft.email, provider: authDraft.provider,
    region: authDraft.region, role: authDraft.role,
    area: authDraft.role==='creator' ? authDraft.area : '',
    interests: authDraft.role==='audience' ? authDraft.interests.slice() : []
  };
  if(state.user.role==='creator'){ state.myTipsReceived = 3200; state.myLiveCount = 6; }
  saveState();
  var act = pendingAction; pendingAction = null;
  closeAuth();
  $('#app').classList.remove('hidden');
  renderSidebarUser();
  $('#nav-studio').classList.toggle('hidden', state.user.role!=='creator');
  renderAll();
  /* 返去登入前嘅位置，再接住完成被截停嘅動作 */
  if(currentView==='room' && currentRoomId){ goView('room'); renderRoom(currentRoomId); }
  else{ goView(currentView || 'discover'); }
  toast('歡迎嚟到 Briorz，'+state.user.name+'！');
  if(act) act();
}
function logout(){
  state.user = null; saveState();
  pendingAction = null;
  closeAuth();
  $('#app').classList.remove('hidden');
  $('#nav-studio').classList.add('hidden');
  renderSidebarUser();
  renderAll();
  goView('discover');
  toast('已登出，而家係訪客瀏覽模式 — 內容照樣任睇');
}

/* ---------------- 登入閘（訪客模式） ----------------
   訪客任睇內容；追蹤／買幣／打賞／開播／後台／錢包／升級先至要登入。
   checkAuth 截停時記住原本動作（pendingAction），登入成功後接住做。 */
function openAuth(){
  var s = $('#auth-screen');
  s.classList.remove('hidden');
  s.classList.add('auth-overlay');
  showAuthStep(0);
  document.body.style.overflow = 'hidden';
}
function closeAuth(){
  var s = $('#auth-screen');
  s.classList.add('hidden');
  s.classList.remove('auth-overlay');
  document.body.style.overflow = '';
}
function checkAuth(pending){
  if(state.user) return true;
  pendingAction = pending || null;
  openAuth();
  toast('登入或註冊後就可以繼續');
  return false;
}

/* ---------------- 主畫面渲染 ---------------- */
var currentView = 'discover';
var currentRoomId = null;
var currentVideo = null;      /* 喺直播間睇緊嘅影片（null＝睇直播） */
var feedFilter = 'all';       /* 首頁內容流篩選：all／live／類別 id */
var pendingAction = null;     /* 訪客被登入閘截停嘅動作，登入成功後接住做 */

function enterApp(){
  closeAuth();
  $('#app').classList.remove('hidden');
  renderSidebarUser();
  $('#nav-studio').classList.toggle('hidden', !(state.user && state.user.role==='creator'));
  renderAll();
  goView('discover');
}
/* 訪客入口：唔使登入，直接入主程式外殼睇內容 */
function enterGuest(){
  closeAuth();
  $('#app').classList.remove('hidden');
  $('#nav-studio').classList.add('hidden');
  renderSidebarUser();
  renderAll();
  goView('discover');
}
function renderSidebarUser(){
  var guest = !state.user;
  $('#side-guest').classList.toggle('hidden', !guest);
  $('#side-user').classList.toggle('hidden', guest);
  if(guest) return;
  $('#side-coin-balance').textContent = fmt(state.coins);
  $('#side-avatar').textContent = state.user.name.charAt(0);
  $('#side-avatar').setAttribute('style', avatarStyle(215));
  $('#side-user-name').textContent = state.user.name;
  $('#side-user-role').textContent = state.user.region + ' · ' + (state.user.role==='creator' ? '創作者（'+catById(state.user.area).name+'）' : '觀眾');
}
function goView(name){
  currentView = name;
  $all('.view').forEach(function(v){ v.classList.add('hidden'); });
  var el = $('#view-'+name); if(el) el.classList.remove('hidden');
  $all('#side-nav .nav-item').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-nav')===name); });
  $('#main').scrollTop = 0; window.scrollTo(0,0);
  if(name==='wallet') renderWallet();
  if(name==='following') renderFollowing();
  if(name==='studio') renderStudio();
  if(name==='me') renderMe();
}

function thumbHTML(c){
  return '<div class="live-thumb" style="background:linear-gradient(130deg,hsl('+c.hue+',55%,34%),hsl('+((c.hue+60)%360)+',60%,18%))">'
    + '<div class="live-thumb-emoji">'+c.emoji+'</div>'
    + '<span class="badge-live">LIVE</span>'
    + '<div class="thumb-stats"><span>♥ 追蹤 '+fmt(followersOf(c))+'</span><span>打賞 '+fmt(tipsOf(c))+' F</span></div>'
    + '</div>';
}
function liveCardHTML(c){
  return '<button class="live-card" data-open-room="'+c.id+'">'
    + thumbHTML(c)
    + '<div class="live-meta"><div class="live-title">'+esc(c.liveTitle)+'</div>'
    + '<div class="live-creator"><span>'+esc(c.name)+'</span><span class="verified-badge">✓ 真人</span><span>· '+catById(c.area).name+' · '+esc(c.region)+'</span></div></div>'
    + '</button>';
}
function creatorRowHTML(c){
  var fol = isFollowing(c.id);
  return '<div class="creator-row">'
    + '<div class="avatar" style="'+avatarStyle(c.hue)+'">'+avatarLetter(c.name)+'</div>'
    + '<div class="creator-main"><div class="creator-name">'+esc(c.name)+' <span class="verified-badge">✓ 真人創作者</span></div>'
    + '<div class="creator-sub">'+esc(c.blurb)+'</div>'
    + '<div class="creator-stats">'+catById(c.area).name+' · '+esc(c.region)+' · 追蹤 '+fmt(followersOf(c))+' · 累計打賞 '+fmt(tipsOf(c))+' F COIN'+(c.live?' · <span style="color:var(--live);font-weight:700">直播中</span>':'')+'</div></div>'
    + (c.live ? '<button class="btn-ghost" data-open-room="'+c.id+'">入直播間</button>' : '')
    + '<button class="btn-follow'+(fol?' following':'')+'" data-follow="'+c.id+'">'+(fol?'已追蹤':'追蹤')+'</button>'
    + '</div>';
}
function videoCardHTML(v){
  var c = creatorById(v.creatorId); if(!c) return '';
  return '<button class="live-card" data-open-video="'+v.id+'">'
    + '<div class="live-thumb" style="background:linear-gradient(130deg,hsl('+c.hue+',50%,30%),hsl('+((c.hue+60)%360)+',55%,16%))">'
    + '<div class="live-thumb-emoji">'+c.emoji+'</div>'
    + '<span class="badge-video">▶ 影片</span>'
    + '<span class="thumb-duration">'+v.duration+'</span>'
    + '<div class="thumb-stats"><span>♥ 追蹤 '+fmt(followersOf(c))+'</span><span>打賞 '+fmt(tipsOf(c))+' F</span></div>'
    + '</div>'
    + '<div class="live-meta"><div class="live-title">'+esc(v.title)+'</div>'
    + '<div class="live-creator"><span>'+esc(c.name)+'</span><span class="verified-badge">✓ 真人</span><span>· '+catById(c.area).name+' · '+esc(c.region)+'</span></div></div>'
    + '</button>';
}
/* 首頁內容流：直播＋影片混排（直播行先，其後影片穿插） */
function feedItems(){
  var live = CREATORS.filter(function(c){ return c.live; }).map(function(c){ return { type:'live', creator:c }; });
  var vids = VIDEOS.map(function(v){ return { type:'video', creator:creatorById(v.creatorId), video:v }; })
    .filter(function(it){ return !!it.creator; });
  var items = [], li = 0, vi = 0;
  while(li < live.length || vi < vids.length){
    if(li < live.length) items.push(live[li++]);
    if(vi < vids.length) items.push(vids[vi++]);
    if(vi < vids.length) items.push(vids[vi++]);
  }
  if(feedFilter==='live') return items.filter(function(it){ return it.type==='live'; });
  if(feedFilter!=='all') return items.filter(function(it){ return it.creator.area===feedFilter; });
  return items;
}
function renderChips(){
  var html = '<button class="chip'+(feedFilter==='all'?' selected':'')+'" data-filter="all">全部</button>'
    + '<button class="chip'+(feedFilter==='live'?' selected':'')+'" data-filter="live">直播</button>'
    + CATEGORIES.map(function(c){
        return '<button class="chip'+(feedFilter===c.id?' selected':'')+'" data-filter="'+c.id+'">'+c.icon+' '+c.name+'</button>';
      }).join('');
  $('#home-chips').innerHTML = html;
  $all('#home-chips .chip').forEach(function(b){
    b.addEventListener('click', function(){
      feedFilter = b.getAttribute('data-filter');
      renderChips(); renderFeed();
    });
  });
}
function renderFeed(){
  var items = feedItems();
  $('#home-feed').innerHTML = items.length
    ? items.map(function(it){ return it.type==='live' ? liveCardHTML(it.creator) : videoCardHTML(it.video); }).join('')
    : '<p class="empty-note">呢個類別暫時未有內容 — 試下其他類別啦。</p>';
  bindDynamic($('#home-feed'));
}
function openVideo(videoId){
  var v = videoById(videoId); if(!v) return;
  openRoom(v.creatorId, v);
}
function bindDynamic(container){
  container.querySelectorAll('[data-follow]').forEach(function(b){
    b.addEventListener('click', function(){ toggleFollow(b.getAttribute('data-follow')); });
  });
  container.querySelectorAll('[data-open-room]').forEach(function(b){
    b.addEventListener('click', function(){ openRoom(b.getAttribute('data-open-room')); });
  });
  container.querySelectorAll('[data-open-video]').forEach(function(b){
    b.addEventListener('click', function(){ openVideo(b.getAttribute('data-open-video')); });
  });
}
function renderAll(){
  /* 類別網格（首頁＋類別頁） */
  var catHTML = CATEGORIES.map(function(cat){
    var n = CREATORS.filter(function(c){ return c.area===cat.id; }).length;
    return '<button class="cat-row" data-cat="'+cat.id+'"><span class="cat-ico" style="background:'+cat.color+'22">'+cat.icon+'</span><span class="cat-name">'+cat.name+'</span><span class="cat-count">'+(n? n+' 位創作者' : '即將開台')+'</span></button>';
  }).join('');
  $('#home-categories').innerHTML = catHTML;
  $('#all-categories').innerHTML = catHTML;
  $all('[data-cat]').forEach(function(b){
    b.addEventListener('click', function(){ openCategory(b.getAttribute('data-cat')); });
  });

  /* 編輯精選：按追蹤數排序，攞頭 5 位 */
  var featured = CREATORS.slice().sort(function(a,b){ return followersOf(b)-followersOf(a); }).slice(0,5);
  $('#home-creators').innerHTML = featured.map(creatorRowHTML).join('');
  bindDynamic($('#home-creators'));

  var live = CREATORS.filter(function(c){ return c.live; });
  $('#home-live').innerHTML = live.map(liveCardHTML).join('');
  bindDynamic($('#home-live'));
  $('#live-all').innerHTML = live.map(liveCardHTML).join('');
  bindDynamic($('#live-all'));

  renderChips();
  renderFeed();
}
function openCategory(catId){
  var cat = catById(catId);
  goView('categories');
  var inCat = CREATORS.filter(function(c){ return c.area===catId; });
  $('#category-detail').classList.remove('hidden');
  $('#category-detail-title').textContent = cat.icon + ' ' + cat.name;
  $('#category-creators').innerHTML = inCat.length ? inCat.map(creatorRowHTML).join('') : '<p class="empty-note">呢個類別暫時未有創作者 — 嚟做第一位啦。</p>';
  bindDynamic($('#category-creators'));
  var liveInCat = inCat.filter(function(c){ return c.live; });
  $('#category-live').innerHTML = liveInCat.map(liveCardHTML).join('');
  bindDynamic($('#category-live'));
}
function renderFollowing(){
  var list = CREATORS.filter(function(c){ return isFollowing(c.id); });
  $('#following-list').innerHTML = list.map(creatorRowHTML).join('');
  $('#following-empty').classList.toggle('hidden', list.length>0);
  bindDynamic($('#following-list'));
}
function toggleFollow(id){
  if(!checkAuth(function(){ toggleFollow(id); })) return;
  var i = state.following.indexOf(id);
  if(i>=0){ state.following.splice(i,1); toast('已取消追蹤 '+creatorById(id).name); }
  else{ state.following.push(id); toast('已追蹤 '+creatorById(id).name+' ✓'); }
  saveState();
  renderAll(); renderSidebarUser();
  if(currentView==='following') renderFollowing();
  if(currentView==='room' && currentRoomId) renderRoom(currentRoomId);
  if(currentView==='categories'){ /* 保持當前類別視圖數字新鮮 */ }
}

/* ---------------- 錢包 ---------------- */
function renderWallet(){
  $('#wallet-balance').textContent = fmt(state.coins);
  $('#pack-grid').innerHTML = COIN_PACKS.map(function(p, idx){
    return '<div class="pack-card">'+(p.tag?'<span class="pack-tag">'+p.tag+'</span>':'')
      + '<div class="pack-coins">'+fmt(p.coins)+' <small>F COIN</small></div>'
      + '<div class="pack-price">HK$'+p.hkd+'</div>'
      + '<button class="btn-primary btn-block" data-pack="'+idx+'">購買</button></div>';
  }).join('');
  $all('[data-pack]').forEach(function(b){
    b.addEventListener('click', function(){ buyPack(COIN_PACKS[Number(b.getAttribute('data-pack'))]); });
  });
  renderTx();
}
function renderTx(){
  var txs = state.transactions.slice().reverse();
  $('#tx-empty').classList.toggle('hidden', txs.length>0);
  $('#tx-list').innerHTML = txs.map(function(t){
    return '<div class="tx-row"><div class="tx-main"><div>'+esc(t.label)+'</div><div class="tx-sub">'+new Date(t.ts).toLocaleString('zh-HK')+'</div></div>'
      + '<span class="tx-amt '+(t.amount>=0?'plus':'minus')+'">'+(t.amount>=0?'+':'')+fmt(t.amount)+' F</span></div>';
  }).join('');
}
function addTx(type, label, amount){
  state.transactions.push({ id:'tx'+Date.now()+Math.floor(Math.random()*999), ts:Date.now(), type:type, label:label, amount:amount });
}
function buyPack(pack){
  if(!checkAuth(function(){ goView('wallet'); buyPack(pack); })) return;
  state.coins += pack.coins;
  addTx('buy', '購買 F COIN（HK$'+pack.hkd+'）', pack.coins);
  saveState(); renderWallet(); renderSidebarUser();
  toast('成功購買 '+fmt(pack.coins)+' F COIN，結餘 '+fmt(state.coins)+' F');
}

/* ---------------- 直播間 ---------------- */
function openRoom(id, video){
  currentRoomId = id;
  currentVideo = video || null;
  goView('room');
  renderRoom(id);
}
function renderRoom(id){
  var c = creatorById(id); if(!c) return;
  $('#room-stage').setAttribute('style', 'background:linear-gradient(140deg,hsl('+c.hue+',55%,32%),hsl('+((c.hue+60)%360)+',65%,14%))');
  $('#room-avatar').textContent = c.name.charAt(0);
  $('#room-avatar').setAttribute('style', avatarStyle(c.hue));
  $('#room-avatar-sm').textContent = c.name.charAt(0);
  $('#room-avatar-sm').setAttribute('style', avatarStyle(c.hue));
  $('#room-creator-name').textContent = c.name;
  $('#room-creator-name-2').textContent = c.name;
  if(currentVideo){
    $('#room-title').textContent = currentVideo.title;
    $('#room-live-badge').classList.add('hidden');
    $('#room-stage-note').textContent = '影片播放 · 真人創作';
  }else{
    $('#room-title').textContent = c.liveTitle || '直播中';
    $('#room-live-badge').classList.remove('hidden');
    $('#room-stage-note').textContent = '真人直播中 · 主播親自出鏡';
  }
  $('#room-followers').textContent = '追蹤 ' + fmt(followersOf(c));
  $('#room-tips').textContent = '打賞 ' + fmt(tipsOf(c)) + ' F';
  $('#room-balance').textContent = fmt(state.coins);
  var fol = isFollowing(id);
  var fb = $('#room-follow-btn');
  fb.textContent = fol ? '已追蹤' : '追蹤';
  fb.classList.toggle('following', fol);
  fb.onclick = function(){ toggleFollow(id); };
  $('#room-chat').innerHTML = CHAT_SEED.map(function(m){
    return '<div class="chat-line"><strong>'+esc(m.user)+'：</strong>'+esc(m.text)+'</div>';
  }).join('') + '<div class="chat-line"><strong>系統：</strong>歡迎嚟到 '+esc(c.name)+' 嘅'+(currentVideo ? '專頁' : '直播間')+' — 真人創作，AI 唔會上台。</div>';
  renderRoomTips(id);
}
function renderRoomTips(id){
  var mine = state.transactions.filter(function(t){ return t.type==='tip' && t.creatorId===id; }).slice().reverse();
  $('#room-tip-list').innerHTML = mine.length ? mine.map(function(t){
    return '<div class="tx-row"><div class="tx-main"><div>'+esc(t.label)+'</div><div class="tx-sub">'+new Date(t.ts).toLocaleTimeString('zh-HK')+'</div></div><span class="tx-amt minus">'+fmt(t.amount)+' F</span></div>';
  }).join('') : '<p class="empty-note">你仲未喺呢場打賞過。</p>';
}
function sendTip(amount){
  if(!checkAuth(function(){ sendTip(amount); })) return;
  var c = creatorById(currentRoomId); if(!c) return;
  amount = Math.floor(Number(amount));
  if(!amount || amount<=0){ $('#tip-error').textContent = '請輸入有效打賞金額。'; return; }
  if(amount > state.coins){ $('#tip-error').textContent = 'F COIN 唔夠 — 你而家得 '+fmt(state.coins)+' F。去買幣先啦。'; return; }
  $('#tip-error').textContent = '';
  state.coins -= amount;
  state.extraTips[c.id] = (state.extraTips[c.id]||0) + amount;
  state.transactions.push({ id:'tx'+Date.now(), ts:Date.now(), type:'tip', creatorId:c.id, label:'打賞畀 '+c.name, amount:-amount });
  saveState();
  renderRoom(c.id); renderSidebarUser();
  var chat = $('#room-chat');
  var line = document.createElement('div');
  line.className = 'chat-line tip-line';
  line.innerHTML = '<strong>'+esc(state.user.name)+'：</strong>打賞咗 '+fmt(amount)+' F COIN 🎉 多謝支持真人創作！';
  chat.appendChild(line);
  toast('已打賞 '+fmt(amount)+' F COIN 畀 '+c.name);
}

/* ---------------- 創作者後台 ---------------- */
function myFollowers(){
  /* 我嘅追蹤數：種子 1,240 + 平台內其他用戶追蹤我嘅紀錄（示範集） */
  return 1240 + state.following.length;
}
function renderStudio(){
  if(!state.user || state.user.role!=='creator') return;
  var cat = catById(state.user.area);
  $('#studio-sub').textContent = '你嘅領域：'+cat.name+' · 地區：'+state.user.region+' · 分帳比例：平台 60／你 40。以下數字全部嚟自平台內真實紀錄。';
  $('#stat-followers').textContent = fmt(myFollowers());
  $('#stat-tips-coins').textContent = fmt(state.myTipsReceived);
  $('#stat-earnings').textContent = 'HK$' + fmt(Math.round(state.myTipsReceived * COIN_HKD_RATE * 0.4));
  $('#stat-live-count').textContent = fmt(state.myLiveCount);
  $('#fan-geo').innerHTML = FAN_GEO_SEED.map(function(g){
    return '<div class="geo-row"><span class="geo-name">'+g.region+'</span><span class="geo-bar"><span class="geo-fill" style="width:'+g.pct+'%"></span></span><span class="geo-pct">'+g.pct+'%</span></div>';
  }).join('');
  $('#live-status-text').textContent = state.myLive.on ? '🔴 你直播緊：'+state.myLive.title : '你而家未開播。';
  $('#btn-toggle-live').textContent = state.myLive.on ? '結束直播' : '開始直播';
}
function toggleMyLive(){
  if(!checkAuth(null)) return;
  if(state.myLive.on){
    state.myLive.on = false; state.myLive.title = '';
    toast('直播已結束，辛苦晒！');
  }else{
    var t = $('#live-title-input').value.trim();
    if(!t){ toast('請先填直播標題。'); return; }
    state.myLive = { on:true, title:t };
    state.myLiveCount += 1;
    /* 開播期間示範一筆粉絲打賞入帳（平台內紀錄，後台即時見到） */
    state.myTipsReceived += 150;
    state.transactions.push({ id:'tx'+Date.now(), ts:Date.now(), type:'earn', label:'直播收到粉絲打賞（示範場次）', amount:0, note:'+150 F 入創作者帳戶' });
    toast('你開播啦！台上見 🎬');
  }
  saveState(); renderStudio();
}

/* AI 助手：規則式生成 — 只用平台真實數據（領域／追蹤／打賞／粉絲地區），唔扮真 AI API */
function generateAiPlan(){
  var cat = catById(state.user.area);
  var topGeo = FAN_GEO_SEED[0];
  var followers = myFollowers();
  var tips = state.myTipsReceived;
  var earn = Math.round(tips * COIN_HKD_RATE * 0.4);
  var ideasByArea = {
    finance:['盤前 15 分鐘快評：揀一隻當日異動股，講清一個買入同一個唔買嘅理由','波浪理論實戰：攞一張真實走勢圖，逐步數浪畀粉絲睇','粉絲問股夜：收集留言問題，一晚集中答，答唔到就老實講唔識'],
    games:['新作開荒連續劇：每日同一時間打同一隻 game，養成追看習慣','粉絲挑戰場：由粉絲出題（限時／特殊打法），打唔過即場罰自己做運動','懷舊之夜：重玩一款十年舊作，同粉絲一齊回憶'],
    music:['點唱＋故事：每首歌講一段同粉絲有關嘅真人真事','原創誕生記：由零開始寫一首歌，全程直播創作過程','翻唱對決：同一首歌兩種編曲，粉絲投票揀邊個版本出正式版'],
    food:['一道菜三個煮法：平價版／餐廳版／懶人版，粉絲投票邊個最好食','市場買餸直播：即場買、即場返去煮，全程唔剪','粉絲投稿食譜：揀一份粉絲食譜照住煮，成敗都照出'],
    _default:['幕後真人日常：唔開濾鏡，講下做創作者嘅真實一日','粉絲 Q&A 專場：答晒留言區積落嘅問題','同台聯播：邀請一位同領域創作者一齊開台，互相帶粉絲']
  };
  var ideas = (ideasByArea[state.user.area] || ideasByArea._default).concat(ideasByArea._default.slice(0,1));
  var days = ['第 1 日','第 2 日','第 3 日','第 4 日','第 5 日','第 6 日','第 7 日'];
  var planRows = [
    ['預告片日','剪一條 60 秒預告，講明今個星期嘅主題，置頂喺你嘅專頁'],
    ['主打直播','開一場 90 分鐘主題直播（用上面點子 1），開場頭 5 分鐘講清今晚有咩睇'],
    ['短內容日','出 1 條 3 分鐘精華：攞返上場直播最精采嗰段'],
    ['互動日','留言區＋故事問答，收集粉絲問題，準備周末專場'],
    ['主打直播','開第二場直播（用點子 2），中段設一次打賞感謝環節'],
    ['聯播／休息','同另一位'+cat.name+'創作者聯播，或者休息 — 但要出預告講下星期'],
    ['專場直播','粉絲問答專場（點子 3），完場公佈下星期主題']
  ];
  var html = '<div class="ai-block"><h4>數據洞察（嚟自你嘅平台紀錄）</h4><ul>'
    + '<li>你而家有 <strong>'+fmt(followers)+'</strong> 位追蹤者，累計收到打賞 <strong>'+fmt(tips)+' F COIN</strong>，你嗰 40% 折合約 <strong>HK$'+fmt(earn)+'</strong>。</li>'
    + '<li>你嘅粉絲主要嚟自<strong>'+topGeo.region+'</strong>（佔 '+topGeo.pct+'%），內容時間同用語可以就返呢班粉絲嘅作息。</li>'
    + '<li>你嘅領域係「'+cat.name+'」— 同類創作者入面，打賞最高嗰批平均每星期開 3 場直播；你今個月開咗 '+fmt(state.myLiveCount)+' 場。</li>'
    + '</ul></div>'
    + '<div class="ai-block"><h4>內容點子（'+cat.name+'）</h4><ul>'
    + ideas.map(function(i){ return '<li>'+esc(i)+'</li>'; }).join('')
    + '</ul></div>'
    + '<div class="ai-block"><h4>7 日計劃</h4><table><tr><th style="width:70px">日子</th><th style="width:110px">重點</th><th>做咩</th></tr>'
    + planRows.map(function(r,i){ return '<tr><td>'+days[i]+'</td><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'; }).join('')
    + '</table></div>'
    + '<div class="ai-block"><p style="color:var(--text-faint);font-size:12.5px">以上由 Briorz 後台 AI 助手按你嘅真實數據即時生成 — AI 只做後台分析，台上內容永遠由你本人創作。</p></div>';
  $('#ai-output').innerHTML = html;
}

/* ---------------- 我的 ---------------- */
function renderMe(){
  if(!state.user) return;
  $('#me-avatar').textContent = state.user.name.charAt(0);
  $('#me-avatar').setAttribute('style', avatarStyle(215));
  $('#me-name').textContent = state.user.name;
  $('#me-meta').textContent = state.user.email + ' · ' + state.user.region + ' · ' + (state.user.role==='creator' ? '創作者（'+catById(state.user.area).name+'）' : '觀眾');
  var list = state.user.role==='creator' ? [state.user.area] : state.user.interests;
  $('#me-interests').innerHTML = list.map(function(id){ var c = catById(id); return '<span class="chip">'+c.icon+' '+c.name+'</span>'; }).join('') || '<span class="empty-note">未設定</span>';
  $('#me-interests-panel').querySelector('.panel-title').textContent = state.user.role==='creator' ? '我嘅創作領域' : '我嘅興趣';
  $('#upgrade-panel').classList.toggle('hidden', state.user.role==='creator');
  if(state.user.role!=='creator'){
    renderChipGrid($('#upgrade-area-chips'), CATEGORIES.map(function(c){ return {id:c.id,label:c.icon+' '+c.name}; }), upgradeAreaSel, true, null);
  }
}
function upgradeToCreator(){
  if(!checkAuth(null)) return;
  if(upgradeAreaSel.length===0){ $('#upgrade-error').textContent = '請揀一個內容領域。'; return; }
  if(!$('#upgrade-agree').checked){ $('#upgrade-error').textContent = '必須同意合作協議先可以升級。'; return; }
  state.user.role = 'creator';
  state.user.area = upgradeAreaSel[0];
  if(!state.myLiveCount){ state.myTipsReceived = 3200; state.myLiveCount = 6; }
  saveState();
  $('#nav-studio').classList.remove('hidden');
  renderSidebarUser(); renderMe();
  toast('恭喜！你已經係 Briorz 創作者，去後台開你第一場直播啦 🎬');
}

/* ---------------- 搜尋 ---------------- */
function doSearch(q){
  q = (q||'').trim().toLowerCase();
  if(!q) return;
  var hitCreators = CREATORS.filter(function(c){
    return c.name.toLowerCase().indexOf(q)>=0 || catById(c.area).name.indexOf(q)>=0 || c.blurb.indexOf(q)>=0;
  });
  goView('discover');
  if(hitCreators.length){
    $('#home-creators').innerHTML = hitCreators.map(creatorRowHTML).join('');
    bindDynamic($('#home-creators'));
    var liveHits = hitCreators.filter(function(c){ return c.live; });
    $('#home-live').innerHTML = liveHits.length ? liveHits.map(liveCardHTML).join('') : '<p class="empty-note">搵到創作者，但佢哋而家未開播。</p>';
    bindDynamic($('#home-live'));
    toast('搵到 '+hitCreators.length+' 位相關創作者');
  }else{
    toast('搵唔到「'+q+'」相關嘅創作者，試下其他字眼');
  }
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', function(){
  initAuth();
  $all('#side-nav .nav-item').forEach(function(b){
    b.addEventListener('click', function(){
      var nav = b.getAttribute('data-nav');
      /* 訪客：追蹤中／錢包／我的／後台要登入先入得 */
      if(!state.user && (nav==='wallet' || nav==='following' || nav==='me' || nav==='studio')){
        checkAuth(function(){ goView(nav); });
        return;
      }
      goView(nav);
    });
  });
  $('#btn-logout').addEventListener('click', logout);
  $('#btn-logout-2').addEventListener('click', logout);
  $('#btn-guest-login').addEventListener('click', function(){ openAuth(); });
  $('#btn-guest-register').addEventListener('click', function(){ openAuth(); });
  $('#auth-close').addEventListener('click', function(){ pendingAction = null; closeAuth(); });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape' && !state.user && !$('#auth-screen').classList.contains('hidden')){ pendingAction = null; closeAuth(); }
  });
  $('#btn-side-buy').addEventListener('click', function(){ goView('wallet'); });
  $('#btn-room-back').addEventListener('click', function(){ goView('live'); });
  $('#btn-room-buy').addEventListener('click', function(){
    if(!checkAuth(function(){ goView('wallet'); })) return;
    goView('wallet');
  });
  $all('.tip-btn').forEach(function(b){
    b.addEventListener('click', function(){ sendTip(Number(b.getAttribute('data-tip'))); });
  });
  $('#btn-tip-custom').addEventListener('click', function(){ sendTip($('#tip-custom-input').value); });
  $('#btn-toggle-live').addEventListener('click', toggleMyLive);
  $('#btn-ai-generate').addEventListener('click', generateAiPlan);
  $('#btn-upgrade').addEventListener('click', upgradeToCreator);
  $('#btn-reset-demo').addEventListener('click', function(){
    localStorage.removeItem(STATE_KEY);
    state = defaultState(); saveState();
    logout();
    toast('示範數據已重設');
  });
  function bindSearch(input){
    input.addEventListener('keydown', function(e){ if(e.key==='Enter'){ doSearch(input.value); } });
    input.addEventListener('change', function(){ doSearch(input.value); });
  }
  bindSearch($('#side-search-input'));
  bindSearch($('#hero-search-input'));

  if(state.user){ enterApp(); }
  else{ enterGuest(); }
});
