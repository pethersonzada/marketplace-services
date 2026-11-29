import { Inter } from "next/font/google";
import "../styles/global.css";
import { isDatabaseMode } from "@/lib/mode";
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
export const metadata = { title: "Marketplace Services", description: "Encontre profissionais e organize seus serviços em um só lugar.", icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }, { url: "/icon.svg", type: "image/svg+xml", sizes: "any" }], apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] } };
export default function RootLayout({ children }) {
 return <html lang="pt-BR" className={inter.variable}><body><a href="#page-content" className="skip-link">Pular para o conteúdo</a><div className="environment-banner">{isDatabaseMode() ? "Ambiente de desenvolvimento · Solicitações persistidas · Sem cobrança real" : "Ambiente demonstrativo · Dados fictícios · Sem contratação ou cobrança real"}</div><div id="page-content" tabIndex={-1}>{children}</div></body></html>;
}
