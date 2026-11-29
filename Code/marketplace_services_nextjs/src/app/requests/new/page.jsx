import { notFound } from "next/navigation";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import RequestCreate from "@/components/requests/RequestCreate";
import { isDatabaseMode } from "@/lib/mode";
import "@/styles/requests.css";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }) { if (!isDatabaseMode()) notFound(); const { serviceId } = await searchParams; if (typeof serviceId !== "string") notFound(); return <div><Title /><main><RequestCreate serviceId={serviceId} /></main><Footer /></div>; }
