import {notFound} from "next/navigation";
import {isDatabaseMode} from "@/lib/mode";
import DemoJourney from "@/components/demo/DemoJourney";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}){if(isDatabaseMode())notFound();const {role}=await searchParams;return <><Title/><main><DemoJourney initialRole={["customer","provider"].includes(role)?role:""}/></main><Footer/></>;}
