import "../styles/global.css";
import { isDatabaseMode } from "@/lib/mode";
export const metadata = { title: "Marketplace Services", description: "Demonstração acadêmica de um marketplace de serviços." };
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <p style={{ margin: 0, padding: "8px 16px", textAlign: "center", background: "#fff4d4", color: "#302400" }}>{isDatabaseMode() ? 'Ambiente de desenvolvimento: contas e serviços persistidos; contratação e cobrança ainda demonstrativas.' : 'Protótipo acadêmico: dados fictícios, sem contratação ou cobrança real.'}</p>
        {children}
      </body>
    </html>
  );
}
