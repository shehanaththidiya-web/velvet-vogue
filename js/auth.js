"use strict";
const VV_AUTH_KEYS={users:"velvet-vogue-users",session:"velvet-vogue-session",orders:"velvet-vogue-orders",messages:"velvet-vogue-messages",addresses:"velvet-vogue-addresses",faqs:"velvet-vogue-admin-faqs",customProducts:"velvet-vogue-custom-products",deletedProducts:"velvet-vogue-deleted-products"};
const VV_ADMIN={id:"admin-001",firstName:"Velvet",lastName:"Admin",email:"admin@velvetvogue.com",phone:"0112345678",password:"admin123",role:"admin"};
function vvRead(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function vvWrite(key,value){localStorage.setItem(key,JSON.stringify(value))}
function vvSeedAuth(){const users=vvRead(VV_AUTH_KEYS.users,[]);if(!users.some(u=>u.email===VV_ADMIN.email)){users.push(VV_ADMIN);vvWrite(VV_AUTH_KEYS.users,users)}}
function vvSession(){return vvRead(VV_AUTH_KEYS.session,null)}
function vvCurrentUser(){const s=vvSession();if(!s)return null;return vvRead(VV_AUTH_KEYS.users,[]).find(u=>u.id===s.userId)||null}
function vvLogin(email,password,remember=true){vvSeedAuth();const u=vvRead(VV_AUTH_KEYS.users,[]).find(x=>x.email.toLowerCase()===email.trim().toLowerCase()&&x.password===password);if(!u)return {ok:false,message:"Email or password is incorrect."};vvWrite(VV_AUTH_KEYS.session,{userId:u.id,role:u.role||"customer",remember,loggedInAt:new Date().toISOString()});return {ok:true,user:u}}
function vvRegister(data){vvSeedAuth();const users=vvRead(VV_AUTH_KEYS.users,[]);if(users.some(u=>u.email.toLowerCase()===data.email.toLowerCase()))return {ok:false,message:"An account already exists with this email."};const u={id:`customer-${Date.now()}`,role:"customer",createdAt:new Date().toISOString(),...data};users.push(u);vvWrite(VV_AUTH_KEYS.users,users);vvWrite(VV_AUTH_KEYS.session,{userId:u.id,role:"customer",remember:true,loggedInAt:new Date().toISOString()});return {ok:true,user:u}}

function vvCheckoutCustomer(data){
 vvSeedAuth();
 const users=vvRead(VV_AUTH_KEYS.users,[]);
 const email=String(data.email||"").trim().toLowerCase();
 if(!email)return {user:null,autoSignedIn:false,created:false};
 const current=vvCurrentUser();
 let index=users.findIndex(u=>String(u.email||"").toLowerCase()===email);
 let user=index>=0?users[index]:null;
 const profile={
  firstName:String(data.firstName||"").trim(),
  lastName:String(data.lastName||"").trim(),
  email:String(data.email||"").trim(),
  phone:String(data.phone||"").trim(),
  lastCheckoutAt:new Date().toISOString()
 };
 let created=false,autoSignedIn=false;
 if(!user){
  user={id:`customer-${Date.now()}`,role:"customer",createdAt:new Date().toISOString(),accountSource:"checkout",password:"",passwordSetupPending:true,...profile};
  users.push(user);
  index=users.length-1;
  created=true;
 }else{
  users[index]={...user,...profile};
  user=users[index];
 }
 vvWrite(VV_AUTH_KEYS.users,users);
 const mayAutoSignIn=created||user.passwordSetupPending===true||current?.id===user.id;
 if(mayAutoSignIn){
  vvWrite(VV_AUTH_KEYS.session,{userId:user.id,role:"customer",remember:true,loggedInAt:new Date().toISOString(),source:"checkout"});
  autoSignedIn=true;
 }
 return {user,autoSignedIn,created};
}
function vvDoLogout(){localStorage.removeItem(VV_AUTH_KEYS.session);location.href="index.html"}
function vvLogout(){showLogoutDialog()}
function showLogoutDialog(){if(document.getElementById("vv-logout-dialog"))return;const wrap=document.createElement("div");wrap.id="vv-logout-dialog";wrap.className="vv-confirm-overlay active";wrap.innerHTML=`<div class="vv-confirm-card" role="dialog" aria-modal="true" aria-labelledby="vv-logout-title"><div class="vv-confirm-icon">↗</div><h2 id="vv-logout-title">Log out of Velvet Vogue?</h2><p>You can sign in again at any time to continue shopping and view your account details.</p><div><button type="button" class="button button-secondary" data-cancel-logout>Stay signed in</button><button type="button" class="button button-primary" data-confirm-logout>Log out</button></div></div>`;document.body.appendChild(wrap);wrap.querySelector('[data-cancel-logout]').addEventListener('click',()=>wrap.remove());wrap.addEventListener('click',e=>{if(e.target===wrap)wrap.remove()});wrap.querySelector('[data-confirm-logout]').addEventListener('click',vvDoLogout)}
function vvRequire(role){const u=vvCurrentUser();if(!u){location.href=`login.html?return=${encodeURIComponent(location.pathname.split('/').pop()+location.search)}`;return null}if(role&&u.role!==role){location.href=u.role==="admin"?"admin.html":"index.html";return null}return u}
function vvAccountDestination(){const u=vvCurrentUser();return !u?"login.html":u.role==="admin"?"admin.html":"account.html"}
function vvUpdateAccountLinks(){const u=vvCurrentUser();document.querySelectorAll('a[aria-label="Account"],a[href="login.html"].header-action-button').forEach(a=>{a.href=vvAccountDestination();a.title=u?`${u.firstName} ${u.lastName}`:"Sign in";a.classList.toggle("is-signed-in",!!u);if(u){const initial=(u.firstName||u.email||"A").trim().charAt(0).toUpperCase();a.innerHTML=`<span class="account-initial" aria-hidden="true">${initial}</span>`;a.setAttribute("aria-label",u.role==="admin"?"Open admin dashboard":`Open ${u.firstName}'s account`)}});document.querySelectorAll('[data-account-name]').forEach(e=>e.textContent=u?u.firstName:"Account")}
function vvOrderId(){const d=new Date(),date=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;return `VV-${date}-${String(vvRead(VV_AUTH_KEYS.orders,[]).length+1).padStart(4,'0')}`}
document.addEventListener("DOMContentLoaded",()=>{vvSeedAuth();vvUpdateAccountLinks()});
window.VVAuth={keys:VV_AUTH_KEYS,read:vvRead,write:vvWrite,session:vvSession,currentUser:vvCurrentUser,login:vvLogin,register:vvRegister,logout:vvLogout,doLogout:vvDoLogout,require:vvRequire,orderId:vvOrderId,updateLinks:vvUpdateAccountLinks,checkoutCustomer:vvCheckoutCustomer};
