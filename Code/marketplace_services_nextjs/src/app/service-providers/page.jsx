import AvatarProviders from "@/components/service-providers/AvatarProviders";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
export default async function ServiceProviders({ searchParams }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 120) : "";
  const category = typeof params.category === "string" ? params.category : "";
  return <div><Title /><main><AvatarProviders query={query} category={category} /></main><Footer /></div>;
}
