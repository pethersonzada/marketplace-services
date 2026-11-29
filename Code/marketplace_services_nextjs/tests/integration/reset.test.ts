import test,{after} from "node:test";
import assert from "node:assert/strict";
import {randomUUID,createHash} from "node:crypto";
import {createDatabase} from "../../src/lib/db";
const db=createDatabase(),base=process.env.API_BASE_URL||"http://127.0.0.1:3000",email="reset-"+randomUUID()+"@example.invalid";
async function post(path:string,data:unknown,cookie=""){return fetch(base+path,{method:"POST",headers:{Origin:base,"Content-Type":"application/json",Cookie:cookie},body:JSON.stringify(data)});}
after(async()=>{await db.user.deleteMany({where:{email}});await db.$disconnect();});
test("recuperação usa hash, expira, revoga sessão e impede reuso",async()=>{
 const registered=await post("/api/auth/register",{name:"Conta teste recuperação",email,password:"senha-antiga-ficticia",role:"CUSTOMER"});assert.equal(registered.status,201);const cookie=registered.headers.get("set-cookie")!.split(";")[0];
 const forgot=await post("/api/auth/forgot-password",{email});assert.equal(forgot.status,200);const data=await forgot.json();assert.ok(data.previewUrl);const token=new URLSearchParams(new URL(data.previewUrl).hash.slice(1)).get("token")!;
 const hash=createHash("sha256").update(token).digest("hex");assert.ok(await db.passwordReset.findUnique({where:{tokenHash:hash}}));assert.equal(await db.passwordReset.findUnique({where:{tokenHash:token}}),null);
 const results=await Promise.all([post("/api/auth/reset-password",{token,password:"senha-nova-ficticia"}),post("/api/auth/reset-password",{token,password:"senha-nova-ficticia"})]);assert.deepEqual(results.map(r=>r.status).sort(),[200,422]);
 const session=await fetch(base+"/api/auth/session",{headers:{Cookie:cookie}});assert.equal((await session.json()).user,null);
 assert.equal((await post("/api/auth/login",{email,password:"senha-antiga-ficticia"})).status,401);assert.equal((await post("/api/auth/login",{email,password:"senha-nova-ficticia"})).status,200);
 const second=await (await post("/api/auth/forgot-password",{email})).json();const expired=new URLSearchParams(new URL(second.previewUrl).hash.slice(1)).get("token")!;await db.passwordReset.updateMany({where:{user:{email}},data:{expiresAt:new Date(0)}});assert.equal((await post("/api/auth/reset-password",{token:expired,password:"senha-nova-ficticia"})).status,422);
 const absent=await(await post("/api/auth/forgot-password",{email:"absent-"+randomUUID()+"@example.invalid"})).json();assert.equal(absent.message,data.message);assert.equal(absent.previewUrl,undefined);
});

test("limite persistido impede nova escrita do cliente",async()=>{
 const login=await post("/api/auth/login",{email,password:"senha-nova-ficticia"});assert.equal(login.status,200);const user=(await login.json()).user;
 const key=createHash("sha256").update("requests:"+user.id).digest("hex"),now=new Date();
 await db.authThrottle.upsert({where:{key},create:{key,count:60,windowStart:now},update:{count:60,windowStart:now}});
 try{const response=await post("/api/requests",{serviceId:randomUUID(),description:"Teste do limite persistido."},login.headers.get("set-cookie")!.split(";")[0]);assert.equal(response.status,429);}
 finally{await db.authThrottle.deleteMany({where:{key}});}
});
