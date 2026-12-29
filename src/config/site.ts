export const siteConfig = {
  name: "ROBOLAB TECHNOLOGY",
  shortName: "ROBOLAB",
  legalName: "ROBOLAB TECHNOLOGY SARL",
  slogan: "Scientific Instruments & Lab Solutions",
  tagline: "Équipements de Laboratoire, Métrologie & Solutions Scientifiques au Maroc",
  logo: "/images/robolab-logo.png",
  contact: {
    // 📲 Numéro WhatsApp & Mobile :
    whatsapp: "212679706224",
    whatsappDisplay: "+212 6 79 70 62 24",
    phoneDisplay: "+212 (0) 679 70 62 24",
    phoneCasablanca: "+212 (0) 522 35 06 66",
    mobile: "+212 (0) 679 70 62 24",
    // 📧 Adresse e-mail professionnelle officielle de réception des devis :
    recipientEmail: "commercial@robolab-tech.com",
    email: "commercial@robolab-tech.com",
    salesEmail: "commercial@robolab-tech.com",
  },
  siegeAddress: "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca",
  branches: [
    {
      city: "Casablanca",
      name: "Agence & Showroom Casablanca",
      address: "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390",
      phone: "+212 (0) 522 35 06 66 / +212 (0) 679 70 62 24",
    },
    {
      city: "Casablanca",
      name: "Siège Social",
      address: "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca",
      phone: "+212 (0) 522 35 06 66 / +212 (0) 679 70 62 24",
    },
  ],
  hours: "Du Lundi au Vendredi : 09h00 – 18h00 (Samedi : 09h00 – 12h00)",
};

/**
 * Cleans an administrative Moroccan postal address (removes floor/apartment numbers,
 * abbreviations like "BD"/"RES" and "PROLONGE") so Google Maps pins the exact building
 * instead of jumping to a differently located business listing.
 */
export function buildGoogleMapsQuery(address: string): string {
  const normalized = address.toLowerCase();
  if (normalized.includes("217") && normalized.includes("brahim roudani")) {
    return encodeURIComponent(
      "217 Boulevard Brahim Roudani, Casablanca, Maroc"
    );
  }

  const cleaned = address
    .replace(/\b(\d+\s*(er|e|ème|eme)?\s*)?(étage|etage|etg|apt|appartement|bureau|magasin|mg)\b[^,-]*/gi, "")
    .replace(/\b(n°|no|n)\s*\d+/gi, "")
    .replace(/\bprolong[ée]e?\b/gi, "")
    .replace(/\bbd\b\.?/gi, "Boulevard")
    .replace(/\bres\b\.?/gi, "Résidence")
    .replace(/\s*-\s*/g, ", ")
    .replace(/,\s*,+/g, ", ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^,|,$/g, "")
    .trim();

  const withCountry = /maroc|morocco/i.test(cleaned)
    ? cleaned
    : `${cleaned}, Maroc`;
  return encodeURIComponent(withCountry);
}
