import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const browser=await chromium.launch(),base=process.env.API_BASE_URL||process.env.BASE_URL||"http://127.0.0.1:3000";
const mode=process.env.MARKETPLACE_MODE==="database"?"database":"demo";
await mkdir("/tmp/feira-review",{recursive:true});
function luminance(hex){const c=hex.replace("#","").match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
function contrast(a,b){const [hi,lo]=[luminance(a),luminance(b)].sort((a,b)=>b-a);return(hi+.05)/(lo+.05);}
try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:"reduce"});
 await page.goto(base+"/home",{waitUntil:"networkidle"});await page.evaluate(()=>document.fonts.ready);
 const search=await page.getByRole("searchbox",{name:"Buscar prestadores"}).boundingBox(),cards=page.locator(".market-providers .provider-card");
 assert.ok(search&&search.y+search.height<viewport.height);assert.equal(await page.locator(".market-categories .category-card").count(),5);assert.equal(await cards.count(),3);
 assert.equal(await cards.locator(".status-badge,.tag,.provider-description,.provider-bottom,.listing-open").count(),0);
 const geometry=await page.evaluate(()=>{const h=document.querySelector("#market-title"),style=getComputedStyle(h),r=h.getBoundingClientRect(),sc=document.querySelector(".category-scroll"),s=getComputedStyle(document.body);return {lines:r.height/parseFloat(style.lineHeight),titleFits:[...h.children].every(x=>x.scrollWidth<=x.clientWidth+1),font:style.fontFamily,bodyFont:getComputedStyle(document.body).fontFamily,loaded:[...document.fonts].some(f=>/caveat/i.test(f.family)&&f.status==="loaded"),horizontal:document.documentElement.scrollWidth<=innerWidth+1,scroll:sc.scrollWidth>sc.clientWidth,toldo:getComputedStyle(document.querySelector(".environment-banner"),"::before").content,categoryToldo:getComputedStyle(document.querySelector(".category-card"),"::before").content,animation:getComputedStyle(document.querySelector(".letreiro-draw")).animationName,colors:["--letreiro-green","--letreiro-yellow","--letreiro-cream"].map(k=>s.getPropertyValue(k).trim())};});
 assert.ok(geometry.lines<=3.1&&geometry.titleFits,JSON.stringify(geometry));assert.ok(geometry.loaded&&geometry.font!==geometry.bodyFont,JSON.stringify(geometry));assert.ok(geometry.horizontal);assert.equal(geometry.toldo,"none");assert.equal(geometry.categoryToldo,"none");assert.equal(geometry.animation,"none");
 assert.ok(contrast(geometry.colors[0],geometry.colors[1])>=4.5);assert.ok(contrast(geometry.colors[0],geometry.colors[2])>=4.5);
 if(viewport.width===390){assert.ok(geometry.scroll);await page.getByText("Deslize para ver mais categorias").waitFor({state:"visible"});assert.equal(await page.locator(".market-providers .profile-card-container").evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(" ").length),1);}
 await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+".png",fullPage:false,animations:"disabled"});
 const first=await cards.first().boundingBox(),third=await cards.nth(2).boundingBox();assert.ok(first&&first.y+first.height<=viewport.height,"Primeira ficha fora da tela: "+JSON.stringify(first));
 if(viewport.width===1366)assert.ok(third&&third.y+third.height<=viewport.height,"Terceira ficha fora da tela: "+JSON.stringify(third));
 console.log(mode+" "+viewport.width+"x"+viewport.height+" título "+geometry.lines+" linhas, fonte carregada, busca visível, contraste verde/amarelo="+contrast(geometry.colors[0],geometry.colors[1]).toFixed(2)+", verde/creme="+contrast(geometry.colors[0],geometry.colors[2]).toFixed(2));
 await page.emulateMedia({reducedMotion:"no-preference"});assert.equal(await page.locator(".letreiro-draw").evaluate(n=>getComputedStyle(n).animationName),"letreiro-pincelada");
 await page.close();
}}finally{await browser.close();}
