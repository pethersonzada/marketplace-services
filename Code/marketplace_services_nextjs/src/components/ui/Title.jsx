import Link from "next/link";
import Image from "next/image";
import SessionMenu from "./SessionMenu";
import { isDatabaseMode } from "../../lib/mode";
import "../../styles/menu.css";
import "../../styles/database.css";
export default function Title() {
  const databaseMode = isDatabaseMode();
  return (
    <nav className="menu">
      <Link href="/home"><Image className="imagem-logo" src="/logo/logo-azul.png" alt="Logo" width={150} height={50} /></Link>
      <ul className="menu-list">
        <li><Link href="/provide">Quero Prestar Serviços</Link></li>
        <li><Link href="/category">Categoria de Serviços</Link></li>
        {!databaseMode && <li><Link href="/enterprise">Para Empresas</Link></li>}
        <li><Link href="/help">Ajuda</Link></li>
      </ul>
      <div className="menu-actions">{databaseMode ? <SessionMenu /> : <Link href="/login" className="all-buttons">Entrar</Link>}</div>
    </nav>
  );
}
