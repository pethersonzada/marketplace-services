// Catálogo demonstrativo com personagens inventados e preços ilustrativos. Nenhum cadastro real.
export const categories = Object.freeze([
  { slug: "informatica", name: "Informática" },
  { slug: "reformas", name: "Reformas e arquitetura" },
  { slug: "limpeza", name: "Limpeza" },
  { slug: "festas", name: "Festas" },
  { slug: "saude", name: "Saúde e bem-estar" },
  { slug: "automotivo", name: "Automotivo" },
  { slug: "quimica", name: "Química" },
  { slug: "juridico", name: "Serviços jurídicos" },
  { slug: "animais", name: "Cuidados com animais" },
  { slug: "design", name: "Design e arte" },
  { slug: "aulas", name: "Aulas e treinamentos" },
  { slug: "culinaria", name: "Culinária" },
]);
export const providers = Object.freeze([
  {
    "slug": "marina-valenca",
    "name": "Marina Valença",
    "profession": "Animadora de festas",
    "category": "festas",
    "serviceTitle": "Recreação para festas infantis",
    "description": "Brincadeiras em grupo, pintura facial e atividades para aniversários.",
    "priceCents": 18000
  },
  {
    "slug": "caio-nogueiral",
    "name": "Caio Nogueiral",
    "profession": "Químico",
    "category": "quimica",
    "serviceTitle": "Orientação técnica em química",
    "description": "Apoio didático na interpretação de conceitos e relatórios de química.",
    "priceCents": 9500
  },
  {
    "slug": "luiza-avelar",
    "name": "Luiza Avelar",
    "profession": "Desenvolvedora",
    "category": "informatica",
    "serviceTitle": "Configuração de computador",
    "description": "Instalação de programas, organização de arquivos e orientação de uso.",
    "priceCents": 8500
  },
  {
    "slug": "davi-montel",
    "name": "Davi Montel",
    "profession": "Personal trainer",
    "category": "saude",
    "serviceTitle": "Sessão de treino orientado",
    "description": "Planejamento de exercícios conforme objetivos e experiência.",
    "priceCents": 7000
  },
  {
    "slug": "rita-torres",
    "name": "Rita Torres",
    "profession": "Enfermeira",
    "category": "saude",
    "serviceTitle": "Orientação de cuidados",
    "description": "Orientações gerais sobre organização de rotinas de cuidado.",
    "priceCents": 12000
  },
  {
    "slug": "renata-cunha",
    "name": "Renata Cunha",
    "profession": "Mecânica",
    "category": "automotivo",
    "serviceTitle": "Inspeção básica do veículo",
    "description": "Conferência inicial de itens de manutenção e diagnóstico visual.",
    "priceCents": 11000
  },
  {
    "slug": "italo-santos",
    "name": "Ítalo Santos",
    "profession": "Arquiteto",
    "category": "reformas",
    "serviceTitle": "Consultoria de reforma",
    "description": "Avaliação de espaço, ideias de layout e orientação para reforma.",
    "priceCents": 20000
  },
  {
    "slug": "isabela-fermont",
    "name": "Isabela Fermont",
    "profession": "Advogada",
    "category": "juridico",
    "serviceTitle": "Consulta jurídica inicial",
    "description": "Conversa inicial para entender a demanda e orientar próximos passos.",
    "priceCents": 16000
  },
  {
    "slug": "tomaz-pedral",
    "name": "Tomaz Pedral",
    "profession": "Cuidador de felinos",
    "category": "animais",
    "serviceTitle": "Visita de cuidado para gatos",
    "description": "Alimentação, higiene do ambiente e companhia durante a visita.",
    "priceCents": 6500
  }
]);
export function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
export function categoryName(slug) {
  return categories.find(category => category.slug === slug)?.name ?? "";
}
export function findProvider(slug) {
  return providers.find(provider => provider.slug === slug);
}
export function searchProviders({ query = "", category = "" } = {}) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return providers.filter(provider => {
    const text = normalize([provider.name, provider.profession, provider.serviceTitle, provider.description, categoryName(provider.category)].join(" "));
    return (!category || provider.category === category) && terms.every(term => text.includes(term));
  });
}
