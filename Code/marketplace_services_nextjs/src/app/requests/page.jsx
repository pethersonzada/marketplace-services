import { notFound } from "next/navigation";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import RequestList from "@/components/requests/RequestList";
import { isDatabaseMode } from "@/lib/mode";
import "@/styles/requests.css";
export const dynamic = "force-dynamic";
export default async function Page() { if (!isDatabaseMode()) notFound();  return <div><Title /><main><RequestList /></main><Footer /></div>; }
