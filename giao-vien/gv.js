/* LEC · Cổng giáo viên: đăng nhập, danh sách lớp, ghi nhật ký dạy (bản thử 12/2026) */
(function(){
// Khi có máy chủ Apps Script: dán link /exec vào đây. Để trống = chế độ thử, nhật ký chỉ lưu trên máy này.
const API = '';
const ACCOUNT = 'teachers.lucinaenglish';
const FULL_MIN = 45, FULL_COVER = 0.8;   // "buổi dạy đầy đủ": ≥45 phút đang mở + đi qua ≥80% slide
const DEMO_CLASSES = [
  {code:'DE1-2601', teacher:'Cô Hà',   level:'DE1', type:'Nhóm', perMonth:8},
  {code:'DE1-2602', teacher:'Thầy Minh', level:'DE1', type:'Nhóm', perMonth:8},
  {code:'BE2-2603', teacher:'Cô Lan',  level:'BE2', type:'1-1',  perMonth:4},
  {code:'DE2-2604', teacher:'Cô Thu',  level:'DE2', type:'Nhóm', perMonth:8},
  {code:'BE1-2605', teacher:'Thầy Nam', level:'BE1', type:'Nhóm', perMonth:8}
];
const LESSONS = [{id:'de1u07', level:'DE1', name:'Đời Sống L1 · Unit 7 · Favorites'}];
const ls = {get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let device = ls.get('gvDevice');
if(!device){device=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));ls.set('gvDevice',device)}
function auth(){const a=ls.get('gvAuth');return a&&a.exp>Date.now()?a:null}
function login(email){
  email=String(email||'').trim().toLowerCase();
  if(email.split('@')[0]!==ACCOUNT) return false;
  ls.set('gvAuth',{email,exp:Date.now()+30*864e5});
  post({action:'login',email,device}); return true;
}
function logout(){localStorage.removeItem('gvAuth')}
async function classes(){
  if(API){try{const r=await fetch(API+'?action=classes');const j=await r.json();if(j.ok)return j.classes}catch(e){}}
  return DEMO_CLASSES;
}
function post(o){
  if(!API) return;
  const body=JSON.stringify(o);
  try{if(navigator.sendBeacon&&navigator.sendBeacon(API,new Blob([body],{type:'text/plain'})))return}catch(e){}
  fetch(API,{method:'POST',body,keepalive:true}).catch(()=>{});
}
/* Một phiên mở bài: mode 'day' (trình chiếu cho lớp) hoặc 'soan' (soạn bài) */
function session(info){
  const s=Object.assign({sid:Date.now().toString(36)+Math.random().toString(36).slice(2,7),device,start:new Date().toISOString(),activeSec:0,fsSec:0,seen:[],total:0,maxSlide:0},info);
  const save=()=>{s.last=new Date().toISOString();const L=ls.get('gvLog',{});L[s.sid]=Object.assign({},s,{seen:s.seen.length});ls.set('gvLog',L)};
  const send=()=>post(Object.assign({action:'log'},s,{seen:s.seen.length}));
  let t=0;
  setInterval(()=>{if(document.visibilityState==='visible'){s.activeSec++;if(document.fullscreenElement||document.webkitFullscreenElement)s.fsSec++}
    if(++t%10===0)save(); if(t%60===0)send()},1000);
  addEventListener('pagehide',()=>{save();send()});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){save();send()}});
  return {slide(i,n){s.total=n;if(!s.seen.includes(i))s.seen.push(i);s.maxSlide=Math.max(s.maxSlide,i+1)}, data:s, save};
}
window.GV={API,ACCOUNT,FULL_MIN,FULL_COVER,DEMO_CLASSES,LESSONS,ls,device,auth,login,logout,classes,session};
})();
