import { notFound } from "next/navigation";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import RequestDetail from "@/components/requests/RequestDetail";
import { isDatabaseMode } from "@/lib/mode";
import "@/styles/requests.css";
export const dynamic = "force-dynamic";
export default async function Page({ params }) { if (!isDatabaseMode()) notFound(); const { id } = await params; return <div><Title /><main><RequestDetail id={id} /></main><Footer /></div>; }
