import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const browser=await chromium.launch(),base=process.env.API_BASE_URL||process.env.BASE_URL||"http://127.0.0.1:3000";
const mode=process.env.MARKETPLACE_MODE==="database"?"database":"demo";
await mkdir("/tmp/feira-review",{recursive:true});
try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:"reduce"});
 await page.goto(base+"/home",{waitUntil:"networkidle"});await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator(".hero,.hero-art").count(),0);
 const search=await page.getByRole("searchbox",{name:"Buscar prestadores"}).boundingBox();assert.ok(search&&search.y<270);
 const categories=page.locator(".market-categories .category-card"),cards=page.locator(".market-providers .provider-card");
 assert.equal(await categories.count(),5);assert.equal(await cards.count(),3);
 assert.equal(await cards.locator(".status-badge,.tag,.provider-description,.provider-bottom,.listing-open").count(),0);
 const geometry=await page.evaluate(()=>{const sections=[...document.querySelectorAll(".market-search,.market-categories,.market-providers")].map(x=>x.getBoundingClientRect());return {gaps:sections.slice(1).map((x,i)=>x.top-sections[i].bottom),horizontal:document.documentElement.scrollWidth<=innerWidth+1,scroll:document.querySelector(".category-scroll").scrollWidth>document.querySelector(".category-scroll").clientWidth,toldo:getComputedStyle(document.querySelector(".environment-banner"),"::before").content,categoryToldo:getComputedStyle(document.querySelector(".category-card"),"::before").content};});
 assert.ok(geometry.gaps.every(g=>g>=(viewport.width===1366?48:32)-.5),JSON.stringify(geometry));assert.ok(geometry.horizontal);assert.equal(geometry.categoryToldo,"none");assert.notEqual(geometry.toldo,"none");
 if(viewport.width===390){assert.ok(geometry.scroll);await page.getByText("Deslize para ver mais categorias").waitFor({state:"visible"});}
 await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+".png",fullPage:false,animations:"disabled"});
 const first=await cards.first().boundingBox(),third=await cards.nth(2).boundingBox();assert.ok(first&&first.y+first.height<=viewport.height,"Primeira ficha fora da tela: "+JSON.stringify(first));
 if(viewport.width===1366)assert.ok(third&&third.y+third.height<=viewport.height,"Terceira ficha fora da tela: "+JSON.stringify(third));
 console.log(mode+" "+viewport.width+"x"+viewport.height+" busca y="+search.y+" primeira ficha y="+first.y+" fim="+(first.y+first.height)+" espaçamentos="+geometry.gaps.join(","));
 await page.goto(base+"/service-providers",{waitUntil:"networkidle"});await page.locator(".provider-link").first().waitFor();await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+"-catalogo.png",fullPage:false,animations:"disabled"});
 await page.locator(".provider-link").first().click();await page.locator(".profile-header").waitFor();await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+"-perfil.png",fullPage:false,animations:"disabled"});
 await page.goto(base+"/login",{waitUntil:"networkidle"});await page.locator("h1").first().waitFor();await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+"-login.png",fullPage:false,animations:"disabled"});
 await page.close();
}}finally{await browser.close();}
