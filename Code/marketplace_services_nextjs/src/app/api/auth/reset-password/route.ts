import type {NextRequest} from "next/server";
import {handleApi,json,parse,readJson,requireOrigin} from "@/lib/api";
import {limitAnonymous} from "@/lib/rate-limit";
import {resetPassword,resetSchema} from "@/modules/auth/reset";
export const runtime="nodejs";
export async function POST(request:NextRequest){return handleApi(async()=>{requireOrigin(request);await limitAnonymous(request,"reset-password",30);const input=parse(resetSchema,await readJson(request));await resetPassword(input.token,input.password); return json({success:true});});}
