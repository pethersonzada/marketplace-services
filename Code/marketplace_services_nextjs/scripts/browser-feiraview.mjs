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
 const search=await page.getByRole("searchbox",{name:"Buscar prestadores"}).boundingBox();assert.ok(search&&search.y<240);
 const cards=page.locator(".market-providers .provider-card");assert.ok(await cards.count()>=3);
 await page.screenshot({path:"/tmp/feira-review/"+mode+"-"+viewport.width+"x"+viewport.height+".png",fullPage:false,animations:"disabled"});
 const first=await cards.first().boundingBox(),third=await cards.nth(2).boundingBox();assert.ok(first&&first.y+first.height<=viewport.height,"Primeira ficha fora da tela: "+JSON.stringify(first));
 if(viewport.width===1366)assert.ok(third&&third.y+third.height<=viewport.height,"Terceira ficha fora da tela: "+JSON.stringify(third));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));

 console.log(mode+" "+viewport.width+"x"+viewport.height+" busca y="+search.y+" primeira ficha y="+first.y+" fim="+(first.y+first.height));
 await page.close();
}}finally{await browser.close();}
