// Catálogo demonstrativo derivado dos cartões originais. Nenhum cadastro real.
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
  { slug: "snoop-dogg", name: "Snoop Dogg", profession: "Animador de Festas", category: "festas", avatar: "/avatar/1.png" },
  { slug: "walter-white", name: "Walter White", profession: "Químico", category: "quimica", avatar: "/avatar/10.png" },
  { slug: "johnny-cash", name: "Johnny Cash", profession: "Desenvolvedor", category: "informatica", avatar: "/avatar/21.png" },
  { slug: "johnny-bravo", name: "Johnny Bravo", profession: "Personal Trainer", category: "saude", avatar: "/avatar/13.png" },
  { slug: "rita-torres", name: "Rita Torres", profession: "Enfermeira", category: "saude", avatar: "/avatar/17.png" },
  { slug: "renata-cunha", name: "Renata Cunha", profession: "Mecânica", category: "automotivo", avatar: "/avatar/19.png" },
  { slug: "italo-santos", name: "Ítalo Santos", profession: "Arquiteto", category: "reformas", avatar: "/avatar/26.png" },
  { slug: "james-mcgill", name: "James McGill", profession: "Advogado", category: "juridico", avatar: "/avatar/23.png" },
  { slug: "gustavo-fring", name: "Gustavo Fring", profession: "Cuidador de Felinos", category: "animais", avatar: "/avatar/28.png" },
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
    const text = normalize([provider.name, provider.profession, categoryName(provider.category)].join(" "));
    return (!category || provider.category === category) && terms.every(term => text.includes(term));
  });
}
