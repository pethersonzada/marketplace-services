import assert from "node:assert/strict";
import {mkdir,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import sharp from "sharp";

if(process.env.MARKETPLACE_MODE!=="database"||process.env.ALLOW_DEMO_SEED!=="true")throw Error("Use apenas banco descartável com seed fictício.");
const base=process.env.API_BASE_URL||"http://127.0.0.1:3000";
assert.equal(new URL(base).hostname,"127.0.0.1","Capturas somente no servidor local.");
const password=process.env.SEED_DEMO_PASSWORD;
assert.ok(password);
const output="/tmp/marketplace-portfolio";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const options={viewport:{width:1440,height:956},deviceScaleFactor:1,timezoneId:"America/Recife",locale:"pt-BR",reducedMotion:"reduce"};
const guest=await browser.newContext(options),customer=await browser.newContext(options),provider=await browser.newContext(options);
const g=await guest.newPage(),c=await customer.newPage();
async function call(context,path,method="GET",data,expected=200){
 const r=await context.request.fetch(base+path,{method,headers:{Origin:new URL(base).origin},...(data===undefined?{}:{data})});
 assert.equal(r.status(),expected,path+": "+(await r.text()).slice(0,300));return r.json();
}
async function snap(page,path,name,ready){
 await page.goto(base+path,{waitUntil:"networkidle"});await ready();
 await page.evaluate(()=>document.fonts.ready);
 const buffer=await page.screenshot({animations:"disabled",fullPage:false});
 await sharp(buffer).resize(1280,850,{fit:"fill"}).webp({quality:83,effort:6}).toFile(output+"/"+name+".webp");
 const image=await sharp(output+"/"+name+".webp").metadata();assert.equal(image.width,1280);assert.equal(image.height,850);
 console.log("Captura real: "+name+" ("+image.width+"x"+image.height+")");
}
try{
 await call(customer,"/api/auth/login","POST",{email:"cliente@example.invalid",password});
 await call(provider,"/api/auth/login","POST",{email:"lia-demo@example.invalid",password});
 const profile=(await call(guest,"/api/providers/lia-demo")).provider;
 const service=profile.services.find(s=>s.title==="Diagnóstico de computador");assert.ok(service);
 const order=(await call(customer,"/api/requests","POST",{serviceId:service.id,description:"Meu computador está lento. Gostaria de um diagnóstico e orientação para o reparo."},201)).request;
 const root="/api/requests/"+order.id;
 const quoted=(await call(provider,root+"/quotes","POST",{priceCents:8000,description:"Diagnóstico inicial e recomendações de manutenção."},201)).request;
 await call(customer,"/api/quotes/"+quoted.quotes[0].id+"/accept","POST",{});
 await call(customer,root+"/booking","POST",{startsAt:new Date(Date.now()+3*86400000).toISOString()},201);
 await call(provider,root+"/status","PATCH",{status:"IN_PROGRESS"});
 await call(provider,root+"/status","PATCH",{status:"COMPLETED"});
 const reviewed=(await call(customer,root+"/review","POST",{rating:5,comment:"Atendimento de demonstração: diagnóstico claro e orientações úteis."},201)).request;
 assert.deepEqual(reviewed.events.map(e=>e.toStatus),["REQUESTED","QUOTED","ACCEPTED","SCHEDULED","IN_PROGRESS","COMPLETED"]);
 await snap(g,"/home","marketplace",()=>g.getByRole("searchbox",{name:"Buscar prestadores"}).waitFor());
 await snap(g,"/category","marketplace-categoria",()=>g.getByRole("heading",{name:"Categorias de Serviço"}).waitFor());
 await snap(g,"/service-providers","marketplace-catalogo",()=>g.getByRole("link",{name:/Lia Costa/}).waitFor());
 await snap(g,"/profile/lia-demo","marketplace-perfil",()=>g.getByText("Avaliação: 5/5 · Atendimento de demonstração: diagnóstico claro e orientações úteis.").waitFor());
 await snap(c,"/requests","marketplace-dashboard",()=>c.getByRole("link",{name:"Diagnóstico de computador"}).waitFor());
 await snap(c,"/requests/"+order.id,"marketplace-timeline",()=>c.getByTestId("request-status").filter({hasText:"Concluído"}).waitFor());
 // Temporary transfer of public, fictitious screenshots to the portfolio repository.
 if(process.env.PORTFOLIO_EXPORT_BASE64==="true"){
  for(const name of ["marketplace","marketplace-categoria","marketplace-catalogo","marketplace-perfil","marketplace-dashboard","marketplace-timeline"]){
   const data=(await readFile(output+"/"+name+".webp")).toString("base64");
   for(let i=0;i<data.length;i+=3000)console.log("PORTFOLIO_WEBP:"+name+":"+i/3000+":"+data.slice(i,i+3000));
  }
 }
}finally{await browser.close();}
