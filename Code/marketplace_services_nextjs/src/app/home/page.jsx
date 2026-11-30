import Title from "@/components/ui/Title";
import Main from "@/components/home/Main";
import Footer from "@/components/ui/Footer";
import Services from "@/components/home/Services";
import HowItWorks from "@/components/home/HowItWorks";
import Avatar from "@/components/ui/Avatar";
import { isDatabaseMode } from "@/lib/mode";
import { providersFromServices } from "@/lib/catalog-view";
import { listServices, listCategories } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export default async function HomePage(){ const databaseMode=isDatabaseMode(); const [records,categories]=databaseMode?await Promise.all([listServices({query:"",category:"",page:1}).then(providersFromServices),listCategories()]):[undefined,undefined]; return <><Title home/><main className="market-home"><Main databaseMode={databaseMode}/><Services items={categories}/><Avatar databaseMode={databaseMode} records={records}/><HowItWorks databaseMode={databaseMode}/></main><Footer/></>; }
