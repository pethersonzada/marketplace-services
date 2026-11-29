import type {NextRequest} from "next/server";
import {handleApi,json,parse,readJson,requireOrigin} from "@/lib/api";
import {limitAnonymous} from "@/lib/rate-limit";
import {requestReset,forgotSchema} from "@/modules/auth/reset";
export const runtime="nodejs";
export async function POST(request:NextRequest){return handleApi(async()=>{requireOrigin(request);await limitAnonymous(request,"forgot-password",30);const input=parse(forgotSchema,await readJson(request));return json(await requestReset(input.email));});}
