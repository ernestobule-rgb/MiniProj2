// MiniProj2: a API guarda códigos (company, gold, phd…); a interface mostra estas etiquetas

export const SPONSOR_TYPES = {
  company: "Empresa",
  nonprofit: "Organização sem fins lucrativos",
  individual: "Particular"
};

export const SPONSOR_LEVELS = {
  bronze: "Bronze",
  silver: "Prata",
  gold: "Ouro"
};

export const EXPERT_TITLES = {
  bachelor: "Licenciado(a)",
  master: "Mestre",
  phd: "Doutor(a)"
};

export const EXPERT_SCOPES = {
  group: "Todo o grupo",
  animals: "Animais específicos"
};

// Nomes dos campos nas mensagens de erro
export const FIELD_LABELS = {
  name: "nome",
  type: "tipo",
  level: "nível",
  animals: "animais",
  start_date: "patrocinador desde",
  email: "e-mail",
  website: "website",
  logo: "logótipo",
  message: "mensagem",
  title: "título académico",
  specialty: "especialidade",
  scope: "âmbito",
  group: "grupo",
  institution: "instituição",
  country: "país",
  profile: "perfil científico",
  photo: "fotografia",
  biography: "biografia",
  id: "identificador"
};

// Iniciais para quando não há logótipo ou fotografia
export const initials = name =>
  String(name || "")
    .split(/\s+/)
    .filter(word => /^[A-Za-zÀ-ÿ]/.test(word))
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join("");

// Primeira fotografia de um animal (links com types = "photo")
export const animalPhoto = animal => {
  const links = (animal && animal.links) || [];
  const photo = links.find(link => link.types === "photo" && link.url);
  return photo ? photo.url : "";
};

// Escapa texto antes de o inserir no HTML das janelas modais ($fire)
export const escapeHtml = text =>
  String(text === undefined || text === null ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
