import PasswordRecovery from "@/components/login/PasswordRecovery";
import Link from "next/link";
import {isDatabaseMode} from "@/lib/mode";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default function Page(){return <main>{isDatabaseMode()?<PasswordRecovery reset={false}/>:<section className="database-panel"><h1>Recuperação de senha</h1><p>O modo demonstrativo não utiliza senhas.</p><Link href="/login">Voltar ao login</Link></section>}</main>;}
