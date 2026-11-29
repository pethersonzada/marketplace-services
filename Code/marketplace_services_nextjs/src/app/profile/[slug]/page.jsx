import { notFound } from "next/navigation";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import ProfilePage from "@/components/profile/ProfilePage";
import { providers, findProvider } from "@/lib/catalog.mjs";
export const dynamicParams = false;
export function generateStaticParams() {
  return providers.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }) {
  const provider = findProvider((await params).slug);
  return { title: provider ? provider.name + " | Perfil demonstrativo" : "Perfil não encontrado" };
}
export default async function Profile({ params }) {
  const provider = findProvider((await params).slug);
  if (!provider) notFound();
  return <div><Title /><main><ProfilePage provider={provider} /></main><Footer /></div>;
}
