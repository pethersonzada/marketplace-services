import { getDb } from "./db";
import type { CatalogService } from "../modules/catalog/service";
export async function providersFromServices(services: CatalogService[]) {
 const result = new Map<string,{slug:string;name:string;profession:string;avatar:string|null;categoryNames:string[];minPrice:number;maxPrice:number;description:string;serviceTitle:string;bio:string}>();
 for(const service of services){const item=service.provider;const existing=result.get(item.slug);
 if(existing){if(!existing.categoryNames.includes(service.category.name))existing.categoryNames.push(service.category.name);existing.minPrice=Math.min(existing.minPrice,service.priceCents);existing.maxPrice=Math.max(existing.maxPrice,service.priceCents);}
 else result.set(item.slug,{slug:item.slug,name:item.user.displayName,profession:item.profession,avatar:item.avatar,categoryNames:[service.category.name],minPrice:service.priceCents,maxPrice:service.priceCents,description:service.description,serviceTitle:service.title,bio:""});}
 if(result.size){const profiles=await getDb().providerProfile.findMany({where:{slug:{in:Array.from(result.keys())}},select:{slug:true,bio:true}});for(const profile of profiles){const item=result.get(profile.slug);if(item)item.bio=profile.bio;}}
 return Array.from(result.values());
}
