export interface IndexEntry {
  label: string;
  category?: string;
  searchQuery?: string;
  productId?: string;
}

/**
 * Répertoire alphabétique A–Z complet des rubriques & équipements de laboratoire ROBOLAB.
 * Les produits dynamiques ajoutés depuis le Back-Office sont fusionnés automatiquement.
 */
export const ALPHABETICAL_LAB_INDEX: IndexEntry[] = [
  // A
  { label: "Abaisse-langue", category: "consommables" },
  { label: "Absorbant chimique", category: "chimie" },
  { label: "Absorption atomique", category: "mesure" },
  { label: "Acidimètre", category: "mesure" },
  { label: "Agitateur magnétique chauffant", category: "appareils", searchQuery: "Agitateur" },
  { label: "Agitateur orbital & à secousses", category: "appareils", searchQuery: "Agitateur" },
  { label: "Agitateur Vortex", category: "appareils", searchQuery: "Vortex" },
  { label: "Alcoomètre", category: "mesure" },
  { label: "Allonge en verre borosilicaté", category: "consommables" },
  { label: "Ampoule à décanter", category: "consommables" },
  { label: "Analyseur d'humidité (Dessiccateur)", category: "balances", searchQuery: "Dessiccateur" },
  { label: "Analyseur de couleur", category: "mesure" },
  { label: "Analyseur de gaz", category: "mesure" },
  { label: "Analyseur Infrarouge", category: "mesure" },
  { label: "Analyseur pour produits alimentaires", category: "mesure" },
  { label: "Anémomètre", category: "mesure" },
  { label: "Aréomètre & Densimètre", category: "mesure" },
  { label: "Armoire de sécurité (Produits inflammables / Acides)", category: "appareils", searchQuery: "Armoire" },
  { label: "Armoire de séchage et décontamination", category: "appareils" },
  { label: "Autoclave de stérilisation", category: "appareils", searchQuery: "Autoclave" },
  { label: "Autolaveur de verrerie", category: "appareils" },
  { label: "Aw-mètre (Activité de l'eau)", category: "mesure" },
  { label: "Azote (Dosage Kjeldahl)", category: "appareils" },

  // B
  { label: "Bain-marie de laboratoire", category: "appareils", searchQuery: "Bain-marie" },
  { label: "Bain à ultrasons", category: "appareils" },
  { label: "Balance analytique (0.1 mg)", category: "balances", searchQuery: "Balance Analytique" },
  { label: "Balance de précision (1 mg / 0.01 g)", category: "balances", searchQuery: "Balance" },
  { label: "Balance industrielle & plateforme", category: "balances", searchQuery: "Balance" },
  { label: "Balance semi-micro (0.01 mg)", category: "balances", searchQuery: "Semi-Micro" },
  { label: "Ballon à fond rond / fond plat", category: "consommables", searchQuery: "Ballon" },
  { label: "Baromètre de précision", category: "mesure" },
  { label: "Bécher en verre borosilicaté 3.3", category: "consommables", searchQuery: "Bécher" },
  { label: "Boîte de Pétri (verre / stérile)", category: "consommables", searchQuery: "Pétri" },
  { label: "Broyeur de laboratoire", category: "appareils" },
  { label: "Burette digitale & en verre", category: "consommables", searchQuery: "Burette" },

  // C
  { label: "Calorimètre", category: "mesure" },
  { label: "Centrifugeuse de paillasse", category: "appareils", searchQuery: "Centrifugeuse" },
  { label: "Chambre climatique", category: "appareils" },
  { label: "Chromatographie (Colonnes & Consommables HPLC)", category: "chimie" },
  { label: "Chronomètre étalonné", category: "mesure" },
  { label: "Colorimètre portable", category: "mesure" },
  { label: "Compteur de colonies", category: "appareils" },
  { label: "Conductimètre de paillasse & portable", category: "mesure", searchQuery: "Conductimètre" },
  { label: "Congélateur de laboratoire (-20°C / -80°C)", category: "appareils" },
  { label: "Creuset en porcelaine / platine", category: "consommables" },
  { label: "Cryotubes & Boîtes de cryoconservation", category: "consommables" },
  { label: "Cuvette pour spectrophotomètre (Quartz / Verre)", category: "consommables" },

  // D
  { label: "DCO-mètre & Thermoréacteur", category: "mesure" },
  { label: "Densimètre numérique", category: "mesure" },
  { label: "Dessiccateur d'humidité halogène", category: "balances", searchQuery: "Dessiccateur" },
  { label: "Dessiccateur sous vide en verre", category: "consommables" },
  { label: "Distillateur d'eau (verre / inox)", category: "appareils" },
  { label: "Distributeur sur flacon", category: "consommables" },
  { label: "Dosimètre & Équipements de sécurité", category: "consommables" },

  // E
  { label: "Électrode pH & Redox", category: "mesure", searchQuery: "pH" },
  { label: "Enceinte climatique & d'essais", category: "appareils" },
  { label: "Enregistreur de température (Data Logger)", category: "mesure", searchQuery: "Thermomètre" },
  { label: "Entonnoir Büchner & analytique", category: "consommables" },
  { label: "Éprouvette graduée Classe A", category: "consommables", searchQuery: "Éprouvette" },
  { label: "Erlenmeyer borosilicaté 3.3", category: "consommables", searchQuery: "Erlenmeyer" },
  { label: "Étalon certifié (pH, Conductivité, Turbidité)", category: "chimie", searchQuery: "Étalon" },
  { label: "Étuve de séchage & stérilisation", category: "appareils", searchQuery: "Étuve" },
  { label: "Évaporateur rotatif (Rotavapor)", category: "appareils" },
  { label: "Extracteur Soxhlet", category: "appareils" },

  // F
  { label: "Filtration sous vide (Rampe & Membranes)", category: "consommables" },
  { label: "Filtres seringues (PTFE, Nylon, PVDF)", category: "consommables" },
  { label: "Fiole jaugée Classe A certifiée", category: "consommables", searchQuery: "Fiole" },
  { label: "Flacon borosilicaté GL45 (Schott Duran)", category: "consommables", searchQuery: "Flacon" },
  { label: "Four à moufle haute température", category: "appareils", searchQuery: "Four" },

  // G
  { label: "Gants nitrile & protection thermique", category: "consommables" },
  { label: "Générateur de gaz (Azote, Hydrogène, Air zéro)", category: "appareils" },

  // H
  { label: "Homogénéisateur & Broyeur à lames", category: "appareils" },
  { label: "Hotte aspirante à filtration / extraction", category: "appareils", searchQuery: "Hotte" },
  { label: "Hotte à flux laminaire (PSM)", category: "appareils" },
  { label: "Hygromètre & Thermo-hygromètre", category: "mesure" },

  // I
  { label: "Incubateur bactériologique & réfrigéré", category: "appareils", searchQuery: "Incubateur" },
  { label: "Incubateur CO2", category: "appareils" },
  { label: "Indicateurs de stérilisation", category: "consommables" },

  // K
  { label: "Karl Fischer (Titrateur d'humidité)", category: "mesure" },
  { label: "Kits d'analyse rapide (Eau, Agroalimentaire)", category: "chimie" },

  // L
  { label: "Lames et lamelles de microscopie", category: "consommables" },
  { label: "Loupe binoculaire & stéréomicroscope", category: "appareils" },
  { label: "Lunettes de protection laboratoire", category: "consommables" },
  { label: "Luxmètre étalonné", category: "mesure" },
  { label: "Lyophilisateur de laboratoire", category: "appareils" },

  // M
  { label: "Manomètre numérique de précision", category: "mesure" },
  { label: "Masse étalon OIML (Classes E2, F1, M1)", category: "balances", searchQuery: "Masse" },
  { label: "Microcentrifugeuse", category: "appareils" },
  { label: "Micropipette monocanal & multicanaux", category: "consommables", searchQuery: "Micropipette" },
  { label: "Microscope optique & trinoculaire", category: "appareils", searchQuery: "Microscope" },
  { label: "Milieux de culture déshydratés", category: "chimie" },
  { label: "Mobilier & Paillasses de laboratoire", category: "appareils" },
  { label: "Mortier et pilon en agate / porcelaine", category: "consommables" },

  // O
  { label: "Oxymètre (Oxygène dissous)", category: "mesure" },

  // P
  { label: "Papier filtre & Papier indicateur pH", category: "consommables" },
  { label: "pH-mètre de paillasse & portable", category: "mesure", searchQuery: "pH-mètre" },
  { label: "Pipette graduée & jaugée Classe A", category: "consommables", searchQuery: "Pipette" },
  { label: "Pipeteur électrique & manuel", category: "consommables" },
  { label: "Pissette de sécurité", category: "consommables" },
  { label: "Plaque chauffante & Agitateur", category: "appareils" },
  { label: "Pointes / Cônes pour micropipettes", category: "consommables" },
  { label: "Polarimètre automatique", category: "mesure" },
  { label: "Pompe à vide à membrane", category: "appareils" },
  { label: "Pompe péristaltique", category: "appareils" },
  { label: "Portoirs pour tubes à essai", category: "consommables" },
  { label: "Produits chimiques & Acides purs", category: "chimie", searchQuery: "Acide" },

  // R
  { label: "Réactifs analytiques (Grade PA / ACS)", category: "chimie", searchQuery: "Réactif" },
  { label: "Réfractomètre numérique & Abbe", category: "mesure", searchQuery: "Réfractomètre" },
  { label: "Réfrigérateur de laboratoire", category: "appareils" },

  // S
  { label: "Sachets de prélèvement stériles", category: "consommables" },
  { label: "Solvants HPLC & LC-MS", category: "chimie", searchQuery: "Solvant" },
  { label: "Sonomètre de précision", category: "mesure" },
  { label: "Spatules & Cuillères en acier inoxydable", category: "consommables" },
  { label: "Spectrophotomètre UV-Visible", category: "mesure", searchQuery: "Spectrophotomètre" },
  { label: "Stérilisateur à air chaud (Poupinel)", category: "appareils" },

  // T
  { label: "Tamis d'analyse inox certifiés ISO 3310", category: "appareils" },
  { label: "Tamiseuse vibrante analytique", category: "appareils" },
  { label: "Thermocycleur PCR", category: "appareils" },
  { label: "Thermomètre numérique & à sonde Pt100", category: "mesure", searchQuery: "Thermomètre" },
  { label: "Titrateur automatique potentiométrique", category: "mesure" },
  { label: "Tube à essai & Tube à centrifuger Falcon", category: "consommables", searchQuery: "Tube" },
  { label: "Turbidimètre de laboratoire & portable", category: "mesure" },

  // V
  { label: "Verrerie borosilicatée 3.3 (Schott Duran)", category: "consommables", searchQuery: "Verrerie" },
  { label: "Vials chromatographie (HPLC / GC)", category: "consommables" },
  { label: "Viscosimètre rotatif (Brookfield)", category: "mesure", searchQuery: "Viscosimètre" },
  { label: "Vortex mélangeur de tubes", category: "appareils", searchQuery: "Vortex" }
];
