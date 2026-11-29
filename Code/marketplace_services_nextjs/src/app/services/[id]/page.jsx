import {notFound} from "next/navigation";
import {getDb} from "@/lib/db";
import {isDatabaseMode} from "@/lib/mode";
import {siteMetadata} from "@/lib/site-metadata";
import {money} from "@/lib/demo.mjs";
import Title from "@/components/ui/Title";
import Footer from "@/components/ui/Footer";
import Link from "next/link";
export const dynamic="force-dynamic";
async function service(id){if(!isDatabaseMode()||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return null;return getDb().service.findFirst({where:{id,active:true},select:{id:true,title:true,description:true,priceCents:true,durationMinutes:true,category:{select:{name:true}},provider:{select:{slug:true,user:{select:{displayName:true}}}}}});}
export async function generateMetadata({params}){const {id}=await params;const item=await service(id);return item?siteMetadata(item.title+" | Marketplace Services",item.description.slice(0,155),"/services/"+id):{title:"Serviço não encontrado",robots:{index:false}};}
export default async function Page({params}){const {id}=await params,item=await service(id);if(!item)notFound();return <><Title/><main className="shell page-section"><section className="surface profile-section"><span className="tag">{item.category.name}</span><h1>{item.title}</h1><p>{item.description}</p><p>Prestador: <Link href={"/profile/"+item.provider.slug}>{item.provider.user.displayName}</Link></p><p>Preço base: {money(item.priceCents)} · {item.durationMinutes} minutos</p><Link className="all-buttons" href={"/requests/new?serviceId="+id}>Solicitar serviço</Link><p className="notice">Orçamento e horário sujeitos a confirmação. Pagamento combinado diretamente.</p></section></main><Footer/></>;}
