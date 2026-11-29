export const transitions={REQUESTED:["provider","QUOTED"],QUOTED:["customer","ACCEPTED"],ACCEPTED:["customer","SCHEDULED"],SCHEDULED:["provider","IN_PROGRESS"],IN_PROGRESS:["provider","COMPLETED"]};
export function advance(order,role,action,input,now=new Date()){
 const next=transitions[order.status];
 if(action==="review"){if(role!=="customer"||order.status!=="COMPLETED"||order.review||!Number.isInteger(input.rating)||input.rating<1||input.rating>5)throw Error("Avaliação indisponível.");return {...order,review:{rating:input.rating,comment:"Avaliação fictícia de demonstração."}};}
 if(!next||next[0]!==role||next[1]!==action)throw Error("Etapa não permitida para este perfil.");
 let patch={};
 if(action==="QUOTED"){if(!Number.isSafeInteger(input.priceCents)||input.priceCents<=0)throw Error("Valor inválido.");patch={priceCents:input.priceCents};}
 if(action==="SCHEDULED"){const start=new Date(input.startsAt);if(!Number.isFinite(+start)||start<=now||+start>+now+366*86400000)throw Error("Escolha um horário futuro dentro de um ano.");patch={startsAt:start.toISOString(),endsAt:new Date(+start+3600000).toISOString()};}
 return {...order,...patch,status:action,events:[...order.events,{status:action,role,date:now.toISOString()}]};
}
