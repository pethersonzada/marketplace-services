import type {Metadata} from "next";
export const siteName="Marketplace Services";
export function siteMetadata(title=siteName,description="Encontre profissionais, solicite orçamentos e acompanhe serviços.",path="/home"):Metadata{
 const candidate=process.env.APP_ORIGIN||(process.env.VERCEL_URL?"https://"+process.env.VERCEL_URL:"https://marketplace-services-zeta.vercel.app");
 let origin:URL;try{origin=new URL(candidate);if(!["http:","https:"].includes(origin.protocol))throw Error();}catch{origin=new URL("https://marketplace-services-zeta.vercel.app");}
 const url=new URL(path,origin).href, image=new URL("/apple-touch-icon.png",origin).href;
 return {metadataBase:origin,title,description,alternates:{canonical:url},openGraph:{title,description,url,siteName,locale:"pt_BR",type:"website",images:[{url:image,width:180,height:180,alt:"Marca Marketplace Services"}]},twitter:{card:"summary",title,description,images:[image]}};
}
