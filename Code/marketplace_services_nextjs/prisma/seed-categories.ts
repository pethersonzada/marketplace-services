import "dotenv/config";
import {createDatabase} from "../src/lib/db";
import {categories} from "../src/lib/catalog.mjs";
const db=createDatabase();
async function run(){try{for(const category of categories)await db.category.upsert({where:{slug:category.slug},create:category,update:{name:category.name}});}finally{await db.$disconnect();}}
run().catch(()=>{console.error("Falha ao inicializar categorias.");process.exitCode=1;});
