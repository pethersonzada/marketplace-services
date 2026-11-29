import {createHash,randomBytes} from "node:crypto";
import {z} from "zod";
import {getDb} from "../../lib/db";
import {ApiError,appOrigin} from "../../lib/api";
import {hashPassword,validPassword} from "../../lib/password";
import {limit} from "../../lib/rate-limit";
const digest=(value:string)=>createHash("sha256").update(value).digest("hex");
export const forgotSchema=z.object({email:z.string().trim().max(254).email().transform(v=>v.toLowerCase())}).strict();
export const resetSchema=z.object({token:z.string().regex(/^[A-Za-z0-9_-]{43}$/),password:z.string().refine(validPassword)}).strict();
const generic="Se houver uma conta elegível, enviaremos instruções para recuperar a senha.";
export async function requestReset(email:string){
 await limit("password-reset-email",email,3,30);
 const origin=appOrigin(), preview=process.env.RESET_PREVIEW==="true" && ["localhost","127.0.0.1"].includes(origin.hostname) && process.env.VERCEL!=="1" && (process.env.NODE_ENV!=="production" || process.env.CI==="true");
 const key=process.env.RESEND_API_KEY, from=process.env.RESET_EMAIL_FROM;
 if(!preview&&!(key&&from))return {message:generic};
 const db=getDb(), user=await db.user.findUnique({where:{email},select:{id:true}});
 if(!user)return {message:generic};
 const token=randomBytes(32).toString("base64url");
 await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${user.id}::uuid FOR UPDATE`;
  await tx.passwordReset.deleteMany({where:{userId:user.id}});
  await tx.passwordReset.create({data:{userId:user.id,tokenHash:digest(token),expiresAt:new Date(Date.now()+30*60000)}});
 });
 const url=new URL("/reset-password",origin);url.hash="token="+token;
 if(preview)return {message:generic,previewUrl:url.href};
 try {
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:[email],subject:"Recuperação de senha | Marketplace Services",text:"Use este link em até 30 minutos: "+url.href+"\nSe não solicitou, ignore esta mensagem."}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error("delivery");
 } catch {console.error("password_reset_delivery_failed");}
 return {message:generic};
}
export async function resetPassword(token:string,password:string){
 const db=getDb(), tokenHash=digest(token);
 const found=await db.passwordReset.findUnique({where:{tokenHash},select:{userId:true,expiresAt:true}});
 const invalid=()=>new ApiError(422,"INVALID_RESET","Link inválido ou expirado.");
 if(!found||found.expiresAt<=new Date())throw invalid();
 const passwordHash=await hashPassword(password);
 await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${found.userId}::uuid FOR UPDATE`;
  const used=await tx.passwordReset.deleteMany({where:{tokenHash,userId:found.userId,expiresAt:{gt:new Date()}}});
  if(used.count!==1)throw invalid();
  await tx.user.update({where:{id:found.userId},data:{passwordHash}});
  await tx.passwordReset.deleteMany({where:{userId:found.userId}});
  await tx.session.deleteMany({where:{userId:found.userId}});
 });
}
