import{c as o}from"./mobile-header-BnKT3puK.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]],y=o("CircleAlert",r);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s=[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]],f=o("LoaderCircle",s),i="https://us-central1-crazy-crm.cloudfunctions.net/submitLandingLead",l="AW-1038551960/lKm_CN30uswaEJiXnO8D",d=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,g=t=>/^05\d{8}$/.test(String(t).replace(/\D/g,"").replace(/^972/,"0")),_=t=>d.test(String(t).trim());function u(){const t=new URLSearchParams(location.search),n={};return["utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid"].forEach(e=>{t.get(e)&&(n[e]=t.get(e))}),n}async function L(t){const n=new AbortController,e=setTimeout(()=>n.abort(),15e3);try{const c=await fetch(i,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...t,...u()}),signal:n.signal});if(!c.ok)throw new Error(`lead ${c.status}`)}finally{clearTimeout(e)}}let a=!1;function h(t,n){if(!a){a=!0;try{window.gtag("event","generate_lead",{send_to:["G-4LJ0HYEW9L"],source:t}),window.gtag("event","conversion",{send_to:l})}catch{}try{n.forEach(([e,c])=>c?window.fbq("track",e,c):window.fbq("track",e))}catch{}}}const w="משהו נתקע בדרך. נסו שוב בעוד רגע או כתבו לי בוואצאפ 054-2012000.";export{y as C,w as E,f as L,_ as a,L as p,h as t,g as v};
