import Link from "next/link";
import SessionMenu from "./SessionMenu";
import DemoSessionMenu from "../demo/DemoSessionMenu";
import Brand from "./Brand";
import Icon from "./Icon";
import { isDatabaseMode } from "../../lib/mode";
export default function Title({home=false}) {
 const databaseMode = isDatabaseMode();
 return <header className={"site-header"+(home?" market-header":"")}><nav className="nav-inner" aria-label="Navegação principal"><Brand/>{!home&&<form action="/service-providers" method="get" className="header-search"><label className="sr-only" htmlFor="header-query">Busca rápida no catálogo</label><input id="header-query" name="q" type="search" placeholder="Buscar serviços" maxLength={120}/><button type="submit" aria-label="Pesquisar no catálogo"><Icon name="search" size={18}/></button></form>}<div className="nav-links"><Link href="/category">Categoria de Serviços</Link><Link href="/provide">Quero Prestar Serviços</Link></div><div className="nav-account">{databaseMode ? <SessionMenu/> : <DemoSessionMenu/>}</div><details className="nav-more"><summary aria-label="Mais opções de navegação"><Icon name="menu"/><span>Menu</span></summary><div className="nav-popover"><Link href="/service-providers">Explorar catálogo</Link>{home&&<><Link href="/category">Categoria de Serviços</Link><Link href="/provide">Quero Prestar Serviços</Link></>}<Link href="/help">Ajuda</Link>{!databaseMode&&<Link href="/demo">Jornada demonstrativa</Link>}{!databaseMode && <><Link href="/enterprise">Para Empresas</Link><Link href="/coupon">Cupons demonstrativos</Link></>}</div></details></nav></header>;
}
