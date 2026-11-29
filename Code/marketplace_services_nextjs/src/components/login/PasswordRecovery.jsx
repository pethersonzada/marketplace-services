"use client";
import {useState} from "react";
import Link from "next/link";
export default function PasswordRecovery({reset=false}){
 const [message,setMessage]=useState(""),[error,setError]=useState(""),[preview,setPreview]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);setError("");setMessage("");setPreview("");const f=new FormData(e.currentTarget);
 try{const token=new URLSearchParams(window.location.hash.slice(1)).get("token");const payload=reset?{token,password:f.get("password")}:{email:f.get("email")};const r=await fetch("/api/auth/"+(reset?"reset-password":"forgot-password"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await r.json();if(!r.ok)throw Error(data.error?.message||"Não foi possível continuar.");setMessage(reset?"Senha atualizada. Entre novamente.":data.message);setPreview(data.previewUrl||"");if(reset)window.history.replaceState(null,"",window.location.pathname);
 }catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="database-panel"><h1>{reset?"Redefinir senha":"Recuperar senha"}</h1><p>{reset?"Use o link recebido e escolha uma nova senha.":"Informe seu e-mail. A resposta não confirma se uma conta existe."}</p><form className="database-form" onSubmit={submit}>{reset?<label>Nova senha<input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label>:<label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>}<button className="all-buttons" disabled={busy}>{reset?"Salvar nova senha":"Solicitar recuperação"}</button></form>{error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}{preview&&<p className="notice">Preview exclusivamente local: <a href={preview}>Abrir link de recuperação</a></p>}<Link href="/login">Voltar ao login</Link></section>;
}
