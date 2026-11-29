import {createHash} from "node:crypto";
import type {NextRequest} from "next/server";
import {getDb} from "./db";
import {ApiError} from "./api";
export async function limit(scope:string, subject:string, max:number, minutes=15){
 const key=createHash("sha256").update(scope+":"+subject).digest("hex"), now=new Date(), cutoff=new Date(now.getTime()-minutes*60000);
 const rows=await getDb().$queryRaw<{count:number}[]>`
 INSERT INTO "AuthThrottle" ("key","count","windowStart","updatedAt") VALUES (${key},1,${now},${now})
 ON CONFLICT ("key") DO UPDATE SET
 "count"=CASE WHEN "AuthThrottle"."windowStart"<=${cutoff} THEN 1 ELSE LEAST("AuthThrottle"."count"+1,1000000) END,
 "windowStart"=CASE WHEN "AuthThrottle"."windowStart"<=${cutoff} THEN ${now} ELSE "AuthThrottle"."windowStart" END,
 "updatedAt"=${now} RETURNING "count"`;
 if(rows[0].count>max)throw new ApiError(429,"RATE_LIMITED","Muitas tentativas. Tente novamente mais tarde.");
}
export async function limitAnonymous(request:NextRequest,scope:string,max=120){
 const ip=process.env.VERCEL==="1"?request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim():null;
 await limit("anonymous:"+scope,ip&&ip.length<=64?ip:"shared",max);
}
