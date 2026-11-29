import { notFound } from "next/navigation";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import ProfilePage from "@/components/profile/ProfilePage";
import { findProvider } from "@/lib/catalog.mjs";
import { isDatabaseMode } from "@/lib/mode";
import { getProvider } from "@/modules/catalog/service";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const name = isDatabaseMode() ? (await getProvider(slug))?.user.displayName : findProvider(slug)?.name;
  return { title: name ? name + " | Marketplace Services" : "Perfil não encontrado" };
}
export default async function Profile({ params }) {
  const { slug } = await params;
  const databaseMode = isDatabaseMode();
  const record = databaseMode ? await getProvider(slug) : null;
  const provider = databaseMode ? record && { ...record, name: record.user.displayName } : findProvider(slug);
  if (!provider) notFound();
  return <div><Title /><main><ProfilePage provider={provider} databaseMode={databaseMode} /></main><Footer /></div>;
}
