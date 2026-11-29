import type {Metadata} from "next";
export const siteName="Marketplace Services";
export function siteMetadata(title=siteName,description="Encontre profissionais, solicite orçamentos e acompanhe serviços.",path="/home"):Metadata{
 const host=process.env.VERCEL_ENV==="production"?(process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL):process.env.VERCEL_URL;
 const candidate=process.env.APP_ORIGIN||(host?"https://"+host:"https://marketplace-services-zeta.vercel.app");
 let origin:URL;try{origin=new URL(candidate);if(!["http:","https:"].includes(origin.protocol))throw Error();}catch{origin=new URL("https://marketplace-services-zeta.vercel.app");}
 const url=new URL(path,origin).href, image=new URL("/social-card",origin).href;
 return {metadataBase:origin,title,description,alternates:{canonical:url},openGraph:{title,description,url,siteName,locale:"pt_BR",type:"website",images:[{url:image,width:1200,height:630,alt:"Marca Marketplace Services"}]},twitter:{card:"summary_large_image",title,description,images:[image]}};
}
