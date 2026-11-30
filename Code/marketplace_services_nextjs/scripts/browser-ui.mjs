import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true});
const base=process.env.API_BASE_URL||process.env.BASE_URL||"http://127.0.0.1:3000";
const db=process.env.MARKETPLACE_MODE==="database";
const mode=db?"database":"demo";
const output=process.env.UI_ARTIFACTS||"/tmp/marketplace-ui";
await mkdir(output,{recursive:true});
const routes=["/home","/category","/service-providers","/login","/provide","/checkout","/payment","/finished","/help","/enterprise","/coupon","/technical-assistance","/service-providers?category=limpeza&q=nao-existe-123"];
const dimensions=[360,390,768,1024,1366,1440];
function luminance(hex){let raw=hex.trim().replace(/^#/,"");if(raw.length===3)raw=raw.split("").map(v=>v+v).join("");assert.match(raw,/^[0-9a-f]{6}$/i,"Token de cor inválido: "+hex);const values=raw.match(/.{2}/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return values[0]*.2126+values[1]*.7152+values[2]*.0722;}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return(values[0]+.05)/(values[1]+.05);}
async function checkPage(page,path,width){
 const response=await page.goto(base+path,{waitUntil:"networkidle"});assert.equal(response.status(),200,path);
 await page.locator("h1").first().waitFor({state:"visible"}).catch(()=>{throw Error("Título ausente em "+path);});
 const geometry=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,fonts:document.fonts.status}));assert.ok(geometry.scroll<=geometry.viewport+1,mode+" "+width+"px "+path+" overflow: "+JSON.stringify(geometry));
}
try{
 for(const width of dimensions){
  const context=await browser.newContext({viewport:{width,height:width===1366?768:width===390?844:900},reducedMotion:"reduce"});
  const page=await context.newPage();page.setDefaultTimeout(15000);
  try {
   await checkPage(page,"/home",width);
   if(width===360){
    const links=await page.locator('link[rel="icon"],link[rel="apple-touch-icon"]').evaluateAll(nodes=>nodes.map(n=>({rel:n.rel,href:n.getAttribute("href")})));
    for(const path of ["/favicon.ico","/icon.svg","/apple-touch-icon.png"]){
     assert.ok(links.some(n=>n.href===path),"Metadado ausente: "+path);
     const response=await page.request.get(base+path);assert.equal(response.status(),200,path);
     const data=await response.body();
     if(path.endsWith(".ico")){assert.deepEqual([...data.subarray(0,6)],[0,0,1,0,3,0]);}
     else if(path.endsWith(".png")){assert.equal(data.readUInt32BE(16),180);assert.equal(data.readUInt32BE(20),180);}
     else assert.match(data.toString(),/#4338ca/);
    }
   }
   const tokens=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement);return Object.fromEntries(["--brand","--ink","--muted","--surface","--bg","--brand-soft","--brand-hover","--success","--success-bg","--warning","--warning-bg","--danger","--danger-bg"].map(key=>[key,s.getPropertyValue(key).trim()]));});
   for(const [fg,bg] of [["--ink","--surface"],["--muted","--surface"],["--muted","--bg"],["--surface","--brand"],["--brand-hover","--brand-soft"],["--success","--success-bg"],["--warning","--warning-bg"],["--danger","--danger-bg"]])assert.ok(contrast(tokens[fg],tokens[bg])>=4.5,"Contraste "+fg+" / "+bg);
   await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),"Pular para o conteúdo");
   await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),"page-content");
   const menu=page.getByLabel("Mais opções de navegação");await menu.focus();await page.keyboard.press("Enter");await page.getByRole("link",{name:"Explorar catálogo",exact:true}).waitFor({state:"visible"});await page.keyboard.press("Enter");
   await page.goto(base+"/category");
   await page.getByRole("searchbox",{name:"Busca rápida no catálogo"}).fill("informatica");await page.getByRole("button",{name:"Pesquisar no catálogo"}).click();await page.waitForURL(url=>url.searchParams.get("q")==="informatica");
   for(const route of routes){
    await checkPage(page,route,width);
    if([360,390,1366,1440].includes(width)&&["/home","/category","/service-providers","/login","/provide","/checkout","/payment","/finished"].includes(route)){await page.screenshot({path:output+"/"+mode+"-"+width+"-"+route.slice(1)+".png",fullPage:true});}
   }
   await page.goto(base+"/service-providers");const profile=page.locator("a.provider-link").first();await profile.waitFor();const href=await profile.getAttribute("href");await checkPage(page,href,width);if([360,390,1366,1440].includes(width))await page.screenshot({path:output+"/"+mode+"-"+width+"-profile.png",fullPage:true});
   if(db){await checkPage(page,"/requests",width);await page.getByRole("alert").filter({hasText:"Entre para continuar"}).waitFor();}
   console.log(mode+": layout, menu, teclado e contraste dos tokens aprovados em "+width+"px.");
  }finally{await context.close();}
 }
}finally{await browser.close();}
