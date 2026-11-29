"use client";
import Link from "next/link";
import {useDemoSession,saveDemo} from "./session";
export default function DemoSessionMenu(){const data=useDemoSession();return data.role?<div className="session-menu"><span>{data.role==="customer"?"Cliente Demo":"Prestador Demo"}</span><Link href="/demo">Minha demonstração</Link><button className="button-secondary" onClick={()=>{saveDemo({...data,role:""});window.location.assign("/home");}}>Sair da demo</button></div>:<Link href="/login" className="all-buttons">Entrar</Link>;}
