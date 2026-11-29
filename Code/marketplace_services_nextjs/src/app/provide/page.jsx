import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import Provide from "@/components/provide/Provide";
import RealProvide from "@/components/provide/RealProvide";
import { isDatabaseMode } from "@/lib/mode";
import { listCategories } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export default async function ProvidePage() { const databaseMode = isDatabaseMode(); return <div><Title />{databaseMode ? <RealProvide categories={await listCategories()} /> : <Provide />}<Footer /></div>; }
