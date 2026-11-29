import Title from "@/components/ui/Title";
import Category from "@/components/category/Category";
import Footer from "@/components/ui/Footer";
import { isDatabaseMode } from "@/lib/mode";
import { listCategories } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export default async function CategoryPage() { const databaseMode = isDatabaseMode(); return <div><Title /><Category databaseMode={databaseMode} items={databaseMode ? await listCategories() : undefined} /><Footer /></div>; }
