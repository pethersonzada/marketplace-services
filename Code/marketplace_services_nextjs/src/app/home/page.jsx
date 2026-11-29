import Title from "@/components/ui/Title";
import Coupon from "@/components/home/Coupon";
import Main from "@/components/home/Main";
import Footer from "@/components/ui/Footer";
import Services from "@/components/home/Services";
import Avatar from "@/components/ui/Avatar";
import { isDatabaseMode } from "@/lib/mode";
import { providersFromServices } from "@/lib/catalog-view";
import { listServices } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const databaseMode = isDatabaseMode();
  const records = databaseMode ? providersFromServices(await listServices({ query: "", category: "", page: 1 })) : undefined;
  return (
    <div>
      <Title />
      {!databaseMode && <Coupon />}
      <Main databaseMode={databaseMode} />
      <Services />
      {!databaseMode && <div className="how-it-works-container"><h2>Como Funciona?</h2><img src="/banner/how-it-works.png" alt="" /></div>}
      <Avatar databaseMode={databaseMode} records={records} />
      <Footer />
    </div>
  );
}
