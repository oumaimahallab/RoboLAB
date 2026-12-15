export interface SubcategoryDetail {
  image?: string;
  description?: string;
}

export interface CatalogueRubrique {
  id: string;
  letter: string;
  name: string;
  familyId: string;
  familyLabel: string;
  image: string;
  description: string;
  subcategories: string[];
  subcategoryDetails?: Record<string, SubcategoryDetail>;
}

const IMG = {
  balance: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
  instruments: "/images/hero-lab-instruments.jpg",
  equipements: "/images/hero-lab-modern.jpg",
  microscope: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
  chimie: "/images/hero-lab-glassware.jpg",
  pharma: "/images/hero-lab-pharma.jpg",
  research: "/images/hero-lab-research.jpg",
  scientific: "/images/hero-lab-scientific.jpg",
  cleanLab: "/images/hero-clean-lab.jpg",
  daylight: "/images/hero-lab-daylight.jpg",
  robolab: "/images/hero-robolab-lab.jpg",
};

export const CATALOGUE_RUBRIQUES: CatalogueRubrique[] = [
  // ===================== A =====================
  {
    id: "agitateurs",
    letter: "A",
    name: "Agitateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Gamme complète d'agitateurs de laboratoire pour l'homogénéisation, le mélange et l'incubation de vos échantillons.",
    subcategories: [
      "Agitateurs à hélices",
      "Agitateurs basculants et 3D",
      "Agitateurs incubateurs",
      "Agitateurs magnétiques chauffants",
      "Agitateurs magnétiques non chauffants",
      "Agitateurs orbitaux",
      "Agitateurs rotatifs",
      "Agitateurs secoueurs va-et-vient",
      "Agitateurs Vortex"
    ]
  },
  {
    id: "analyseurs-o2-co2",
    letter: "A",
    name: "Analyseurs d’O2 et CO2",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Analyseurs de gaz de haute précision pour le contrôle qualité en laboratoire, en production ou en mode portable.",
    subcategories: [
      "Analyseurs portables",
      "Analyseurs de laboratoire",
      "Analyseurs de production",
      "Analyseur proche infrarouge"
    ]
  },
  {
    id: "armoires-de-securite",
    letter: "A",
    name: "Armoires de sécurité",
    familyId: "securites-hygienes",
    familyLabel: "Sécurités & Hygiènes",
    image: IMG.cleanLab,
    description: "Solutions de stockage sécurisé conformes aux normes européennes pour produits dangereux, inflammables et corrosifs.",
    subcategories: [
      "Pour produits inflammables",
      "Pour les produits corrosifs",
      "Pour produits multirisques",
      "À ventilation filtrante"
    ]
  },
  {
    id: "armoires-refrigerees",
    letter: "A",
    name: "Armoires réfrigérées",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Armoires réfrigérées professionnelles conçues pour la conservation fiable des réactifs, échantillons et milieux.",
    subcategories: [
      "Armoires réfrigérées Liebherr",
      "Armoires réfrigérées Lovibond"
    ]
  },
  {
    id: "atp-metres",
    letter: "A",
    name: "ATP-mètres",
    familyId: "securites-hygienes",
    familyLabel: "Sécurités & Hygiènes",
    image: IMG.instruments,
    description: "Systèmes de contrôle rapide de l'hygiène de surface et de l'eau par bioluminescence ATP.",
    subcategories: [
      "ATP-mètres portables",
      "Écouvillons & réactifs ATP"
    ]
  },
  {
    id: "autoclaves",
    letter: "A",
    name: "Autoclaves",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Autoclaves de stérilisation vapeur pour la microbiologie, la verrerie, les liquides et les déchets de laboratoire.",
    subcategories: [
      "Autoclaves de table",
      "Autoclaves Astell"
    ]
  },
  {
    id: "auxiliaires-de-pipetage",
    letter: "A",
    name: "Auxiliaires de pipetage",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.chimie,
    description: "Pipeteurs ergonomiques et précis pour le transfert sécurisé des volumes avec pipettes en verre ou plastique.",
    subcategories: [
      "Auxiliaires de pipetage mécaniques",
      "Auxiliaires de pipetage électroniques"
    ]
  },
  {
    id: "aw-metres",
    letter: "A",
    name: "AW-mètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Appareils de mesure de l'activité de l'eau (Aw) pour le contrôle stabilité en agroalimentaire et pharmacie.",
    subcategories: [
      "AW-mètres de paillasse",
      "Sondes & étalons d'activité de l'eau"
    ]
  },

  // ===================== B =====================
  {
    id: "bains-a-ultrasons",
    letter: "B",
    name: "Bains à ultrasons",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Cuves à ultrasons performantes pour le nettoyage en profondeur de la verrerie, des tamis et des pièces délicates.",
    subcategories: [
      "Bains à ultrasons analogiques",
      "Bains à ultrasons numériques & chauffants"
    ]
  },
  {
    id: "bains-marie",
    letter: "B",
    name: "Bains-marie",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.scientific,
    description: "Bains-marie de précision à régulation électronique pour toutes vos applications de chauffage et d'incubation.",
    subcategories: [
      "Bains-marie ATL — Universels",
      "Bains-marie ATL — Pour butyromètres",
      "Bains-marie ATL — Pour extraits secs",
      "Bains-marie Humeau — Universels",
      "Bains-marie Memmert — Universels"
    ]
  },
  {
    id: "bains-thermostates",
    letter: "B",
    name: "Bains thermostatés",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Bains thermostatés et thermoplongeurs garantissant une excellente stabilité thermique en laboratoire.",
    subcategories: [
      "Thermoplongeurs",
      "Bains thermostatés à circulation"
    ]
  },
  {
    id: "bains-cryothermostates",
    letter: "B",
    name: "Bains cryothermostatés",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Circulateurs réfrigérés et bains cryothermostatés pour le contrôle précis des basses températures.",
    subcategories: [
      "Bains cryothermostatés à circulation"
    ]
  },
  {
    id: "balances",
    letter: "B",
    name: "Balances",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.balance,
    description: "Balances analytiques, de précision et industrielles des plus grands constructeurs mondiaux avec certificat métrologique.",
    subcategories: [
      "Balances Humeau",
      "Balances Ohaus",
      "Balances Sartorius"
    ]
  },
  {
    id: "becs-bunsen",
    letter: "B",
    name: "Becs Bunsen",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.chimie,
    description: "Becs Bunsen à gaz, de sécurité ou électriques pour la stérilisation à la flamme et le travail en zone stérile.",
    subcategories: [
      "Becs Bunsen classiques",
      "Becs Bunsen de sécurité",
      "Becs électriques"
    ]
  },
  {
    id: "biocollecteurs",
    letter: "B",
    name: "Biocollecteurs",
    familyId: "securites-hygienes",
    familyLabel: "Sécurités & Hygiènes",
    image: IMG.cleanLab,
    description: "Préleveurs et échantillonneurs d'air microbiologiques pour le contrôle des salles propres et zones à atmosphère contrôlée.",
    subcategories: [
      "Biocollecteurs Microflow",
      "Échantillonneur d’air MD8"
    ]
  },
  {
    id: "broyeurs",
    letter: "B",
    name: "Broyeurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.research,
    description: "Broyeurs, mixeurs et malaxeurs pour la préparation rapide et reproductible de vos échantillons solides ou alimentaires.",
    subcategories: [
      "Broyeurs-mixeurs à couteaux",
      "Broyeur à cyclone",
      "Broyeurs ultra-centrifuge",
      "Broyeur-dispenseur",
      "Malaxeurs"
    ]
  },

  // ===================== C =====================
  {
    id: "centrifugeuses",
    letter: "C",
    name: "Centrifugeuses",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Large gamme de centrifugeuses manuelles, de paillasse, réfrigérées et haute capacité pour tous types de tubes.",
    subcategories: [
      "Centrifugeuse Super Vario",
      "Centrifugeuse Nova Safety",
      "Centrifugeuses manuelles",
      "Centrifugeuses EBA 200 et 200 S",
      "Centrifugeuses MIKRO 200 et 200R",
      "Centrifugeuses MIKRO 220 et 220R",
      "Centrifugeuses ROTOFIX 32A",
      "Centrifugeuses UNIVERSAL 320 et 320R",
      "Centrifugeuses ROTANTA 460 et 460 R"
    ]
  },
  {
    id: "chiller",
    letter: "C",
    name: "Chiller",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Refroidisseurs à circulation compacts et haute puissance pour évaporateurs rotatifs et réacteurs de laboratoire.",
    subcategories: [
      "Minichillers",
      "Unichillers"
    ]
  },
  {
    id: "chloruremetre",
    letter: "C",
    name: "Chloruremètre",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Instruments dédiés au dosage précis des ions chlorures dans l'industrie agroalimentaire et le contrôle de l'eau.",
    subcategories: [
      "Chloruremètres de paillasse"
    ]
  },
  {
    id: "colorimetres",
    letter: "C",
    name: "Colorimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Colorimètres portables mono-paramètre et multi-paramètres pour l'analyse rapide de la qualité de l'eau.",
    subcategories: [
      "Colorimètres DR300",
      "Colorimètre DR900",
      "Colorimètre MD100"
    ]
  },
  {
    id: "compteurs-de-colonies",
    letter: "C",
    name: "Compteurs de colonies",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.microscope,
    description: "Compteurs de colonies manuels ergonomiques et compteurs automatiques haute définition pour la microbiologie.",
    subcategories: [
      "Compteurs de colonies manuels",
      "Compteurs de colonies automatiques"
    ]
  },
  {
    id: "compteurs-de-particules",
    letter: "C",
    name: "Compteurs de particules",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.cleanLab,
    description: "Compteurs de particules laser pour la qualification et la surveillance des salles propres et zones contrôlées.",
    subcategories: [
      "Compteurs de particules portables & fixes"
    ]
  },
  {
    id: "conductimetres",
    letter: "C",
    name: "Conductimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Appareils de mesure de conductivité, résistivité, salinité et TDS pour le laboratoire et le terrain.",
    subcategories: [
      "Conductimètres de paillasse",
      "Conductimètres portables"
    ]
  },
  {
    id: "congelateurs",
    letter: "C",
    name: "Congélateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Congélateurs scientifiques de -20°C jusqu'à l'ultra-basse température -150°C pour la conservation longue durée.",
    subcategories: [
      "Congélateurs -20°C",
      "Congélateurs -40°C",
      "Congélateurs -86°C",
      "Congélateurs -150°C",
      "Combinés"
    ]
  },
  {
    id: "cryoscopes",
    letter: "C",
    name: "Cryoscopes",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.scientific,
    description: "Cryoscopes de référence pour la détermination précise du point de congélation du lait et le contrôle qualité laitier.",
    subcategories: [
      "Cryoscope Advanced",
      "Cryoscope Cryostar",
      "Cryoscope Cryotouch"
    ]
  },

  // ===================== D =====================
  {
    id: "demineralisateur",
    letter: "D",
    name: "Déminéralisateur",
    familyId: "filtration",
    familyLabel: "Filtration",
    image: IMG.cleanLab,
    description: "Systèmes de déminéralisation et cartouches résines échangeuses d'ions pour produire une eau pure de laboratoire.",
    subcategories: [
      "Déminéralisateurs à cartouches",
      "Cartouches de rechange"
    ]
  },
  {
    id: "densimetres",
    letter: "D",
    name: "Densimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Densimètres numériques portables et aréomètres de précision pour la mesure rapide de masse volumique.",
    subcategories: [
      "Densimètre aréomètre digital portable"
    ]
  },
  {
    id: "desinsectiseurs",
    letter: "D",
    name: "Désinsectiseurs",
    familyId: "securites-hygienes",
    familyLabel: "Sécurités & Hygiènes",
    image: IMG.cleanLab,
    description: "Désinsectiseurs professionnels à plaques de glu et UV pour les environnements agroalimentaires et laboratoires.",
    subcategories: [
      "Désinsectiseurs FlyinBox",
      "Désinsectiseurs Capture",
      "Désinsectiseurs AGR"
    ]
  },
  {
    id: "dessiccateurs",
    letter: "D",
    name: "Dessiccateurs",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.balance,
    description: "Dessiccateurs halogènes et infrarouges pour la détermination rapide et précise du taux d'humidité et d'extrait sec.",
    subcategories: [
      "Dessiccateurs d'humidité halogènes"
    ]
  },
  {
    id: "diluteurs-gravimetriques",
    letter: "D",
    name: "Diluteurs gravimétriques",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.research,
    description: "Diluteurs gravimétriques et diluteurs en série pour automatiser la préparation d'échantillons microbiologiques.",
    subcategories: [
      "Diluteurs gravimétriques",
      "Diluteur en série Inlabtec"
    ]
  },
  {
    id: "distillateurs",
    letter: "D",
    name: "Distillateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.chimie,
    description: "Distillateurs d'eau en verre ou inox pour la production continue d'eau distillée et bi-distillée.",
    subcategories: [
      "Mono-distillateurs",
      "Bi-distillateurs",
      "Accessoires"
    ]
  },
  {
    id: "distributeurs",
    letter: "D",
    name: "Distributeurs",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.chimie,
    description: "Distributeurs sur flacon haute résistance chimique pour le dosage répétitif et sécurisé des réactifs et solvants.",
    subcategories: [
      "Distributeurs Dispensettes",
      "Distributeurs Ceramus classique"
    ]
  },
  {
    id: "doseurs-de-proteines",
    letter: "D",
    name: "Doseurs de protéines",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.scientific,
    description: "Systèmes d'analyse et de dosage des protéines et diluteurs de précision pour laboratoires agroalimentaires.",
    subcategories: [
      "Doseurs de protéines",
      "Diluteur Hamilton"
    ]
  },

  // ===================== E =====================
  {
    id: "etuves-universelles",
    letter: "E",
    name: "Étuves universelles",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Étuves de séchage, chauffage et vieillissement thermique à convection naturelle ou forcée.",
    subcategories: [
      "Étuves Memmert",
      "Étuves Humeau",
      "Étuves Binder"
    ]
  },
  {
    id: "etuves-bacteriologiques",
    letter: "E",
    name: "Étuves bactériologiques",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Étuves d'incubation microbiologique assurant une homogénéité thermique exceptionnelle.",
    subcategories: [
      "Étuves Memmert",
      "Étuves Hettich",
      "Étuves Humeau",
      "Étuves Binder"
    ]
  },
  {
    id: "etuves-refrigerees",
    letter: "E",
    name: "Étuves réfrigérées",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Incubateurs réfrigérés de précision pour la détermination de la DBO, la microbiologie et les tests de stabilité.",
    subcategories: [
      "Par Effet Peltier",
      "Par Groupe Froid"
    ]
  },
  {
    id: "enceintes-climatiques",
    letter: "E",
    name: "Enceintes climatiques",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.daylight,
    description: "Enceintes à contrôle précis de température et d'humidité pour essais climatiques et études de stabilité ICH.",
    subcategories: [
      "Par Effet Peltier",
      "Par Groupe Froid"
    ]
  },
  {
    id: "ensemenceur-spiral",
    letter: "E",
    name: "Ensemenceur spiral",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.research,
    description: "Ensemenceurs automatiques en spirale réduisant drastiquement les dilutions manuelles en microbiologie.",
    subcategories: [
      "Ensemenceurs automatiques spiral"
    ]
  },
  {
    id: "evaporateurs-rotatifs",
    letter: "E",
    name: "Évaporateurs rotatifs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.chimie,
    description: "Évaporateurs rotatifs modulaires pour la distillation douce et la concentration de solvants en laboratoire.",
    subcategories: [
      "Évaporateurs rotatifs manuels & motorisés"
    ]
  },
  {
    id: "extracteurs",
    letter: "E",
    name: "Extracteurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.scientific,
    description: "Systèmes d'extraction des matières grasses et composés organiques selon Soxhlet, Randall et méthodes automatiques.",
    subcategories: [
      "Extracteur de matières grasses Ankom",
      "Extracteur Soxhlet Buchi",
      "Extracteurs automatiques"
    ]
  },

  // ===================== F =====================
  {
    id: "fibres",
    letter: "F",
    name: "Fibres",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.research,
    description: "Analyseurs dédiés au dosage des fibres alimentaires, brutes, détergentes (NDF/ADF) et digestibilité.",
    subcategories: [
      "Fibres Diététiques",
      "Fibres brutes et détergentes",
      "Incubateur Daisy"
    ]
  },
  {
    id: "floculateurs",
    letter: "F",
    name: "Floculateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Floculateurs multi-postes (Jar-Test) pour les essais de coagulation-floculation dans le traitement des eaux.",
    subcategories: [
      "Floculateurs 4 et 6 postes"
    ]
  },
  {
    id: "fours-a-moufle",
    letter: "F",
    name: "Fours à moufle",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Fours haute température jusqu'à 1300°C pour la calcination, la détermination des cendres et les traitements thermiques.",
    subcategories: [
      "Fours à moufle compacts",
      "Fours à chambre",
      "Fours de laboratoire"
    ]
  },

  // ===================== H =====================
  {
    id: "hottes-chimiques",
    letter: "H",
    name: "Hottes chimiques",
    familyId: "mobiliers-laboratoires",
    familyLabel: "Mobiliers laboratoires",
    image: IMG.cleanLab,
    description: "Hottes à filtration moléculaire et particulaire sans raccordement pour la protection contre les vapeurs chimiques.",
    subcategories: [
      "Hottes à filtration H06",
      "Hottes à filtration H09",
      "Hottes à filtration H12",
      "Hottes à filtration H15",
      "Accessoires communs hottes Trionyx"
    ]
  },
  {
    id: "hottes-microbiologiques",
    letter: "H",
    name: "Hottes microbiologiques",
    familyId: "mobiliers-laboratoires",
    familyLabel: "Mobiliers laboratoires",
    image: IMG.pharma,
    description: "Hottes à flux laminaire et Postes de Sécurité Microbiologique (PSM) assurant la protection produit et opérateur.",
    subcategories: [
      "Hottes à flux laminaire horizontal",
      "Hottes à flux laminaire vertical",
      "Postes de Sécurité Microbiologique"
    ]
  },

  // ===================== I =====================
  {
    id: "incubateurs",
    letter: "I",
    name: "Incubateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Incubateurs universels, bactériologiques, réfrigérés et incubateurs CO2 pour la culture cellulaire et microbiologique.",
    subcategories: [
      "Incubateurs universels",
      "Incubateurs bactériologiques",
      "Incubateurs réfrigérés",
      "Incubateurs CO2 Memmert",
      "Incubateurs CO2 Binder",
      "Mini-étuves"
    ]
  },

  // ===================== K =====================
  {
    id: "kjeldahl",
    letter: "K",
    name: "Kjeldahl",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.chimie,
    description: "Minéralisateurs et distillateurs Kjeldahl complets pour le dosage de l'azote total et des protéines.",
    subcategories: [
      "Kjeldahl Buchi",
      "Kjeldahl Velp"
    ]
  },

  // ===================== L =====================
  {
    id: "laveurs",
    letter: "L",
    name: "Laveurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.cleanLab,
    description: "Laveurs-désinfecteurs de verrerie de laboratoire avec paniers et modules sur mesure pour un lavage reproductible.",
    subcategories: [
      "Laveurs et laveurs-désinfecteurs",
      "Paniers",
      "Modules",
      "Compléments"
    ]
  },
  {
    id: "lyophilisateurs",
    letter: "L",
    name: "Lyophilisateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Lyophilisateurs de paillasse compacts pour la recherche, le développement et la conservation d'échantillons sensibles.",
    subcategories: [
      "LyoQuest",
      "LyoQuest Plus"
    ]
  },

  // ===================== M =====================
  {
    id: "microscopes",
    letter: "M",
    name: "Microscopes",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.microscope,
    description: "Microscopes droits, inversés et loupes binoculaires/trinoculaires à optique de haute résolution.",
    subcategories: [
      "Loupes binoculaires et trinoculaires",
      "Série B-150",
      "Série B-190",
      "Série B-290",
      "Série B-380",
      "Série B-510BF",
      "Microscope inversé",
      "Microscope droit CX23"
    ]
  },
  {
    id: "micropipettes",
    letter: "M",
    name: "Micropipettes",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.chimie,
    description: "Micropipettes monocanal et multicanal, mécaniques ou électroniques, reconnues pour leur ergonomie et précision.",
    subcategories: [
      "Micropipettes Acura",
      "Micropipettes mécaniques — Proline",
      "Micropipettes mécaniques — Tacta",
      "Micropipettes électroniques — Picus",
      "Micropipettes Finnpipettes F1",
      "Micropipettes Finnpipettes F2",
      "Micropipettes Finnpipettes F3"
    ]
  },
  {
    id: "multiparametres-de-paillasse",
    letter: "M",
    name: "Multiparamètres de paillasse",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Appareils multiparamètres de laboratoire mesurant pH, conductivité, oxygène dissous et ions simultanément.",
    subcategories: [
      "Multiparamètres Humeau",
      "Multiparamètres Mettler",
      "Multiparamètres WTW"
    ]
  },
  {
    id: "multiparametres-portables",
    letter: "M",
    name: "Multiparamètres portables",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Instruments multiparamètres robustes et étanches pour le contrôle qualité de l'eau sur le terrain et en usine.",
    subcategories: [
      "Multiparamètres Humeau",
      "Multiparamètres Mettler",
      "Multiparamètres WTW"
    ]
  },

  // ===================== O =====================
  {
    id: "osmoseurs",
    letter: "O",
    name: "Osmoseurs",
    familyId: "filtration",
    familyLabel: "Filtration",
    image: IMG.cleanLab,
    description: "Systèmes de purification d'eau ultrapure et osmosée pour l'alimentation des instruments analytiques.",
    subcategories: [
      "Arium mini"
    ]
  },
  {
    id: "oxymetres",
    letter: "O",
    name: "Oxymètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Oxymètres de précision pour la mesure de l'oxygène dissous dans les eaux potables, usées et procédés industriels.",
    subcategories: [
      "Oxymètres Humeau",
      "Oxymètres Mettler",
      "Oxymètres WTW"
    ]
  },

  // ===================== P =====================
  {
    id: "ph-metres",
    letter: "P",
    name: "pH-mètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "pH-mètres de paillasse, portables et électrodes spécialisées des marques de référence mondiale.",
    subcategories: [
      "pH-mètres Humeau — Paillasse",
      "pH-mètres Humeau — Portables",
      "pH-mètres Humeau — Électrodes de pH",
      "pH-mètres Mettler — Paillasse",
      "pH-mètres Mettler — Portables",
      "pH-mètres Mettler — Électrodes de pH",
      "pH-mètres WTW — Paillasse",
      "pH-mètres WTW — Portables",
      "pH-mètres WTW — Électrodes de pH",
      "pH-mètres Knick — Portables"
    ]
  },
  {
    id: "plaques-chauffantes",
    letter: "P",
    name: "Plaques chauffantes",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Plaques chauffantes céramique ou aluminium haute résistance chimique pour le chauffage homogène en laboratoire.",
    subcategories: [
      "Plaques chauffantes numériques & analogiques"
    ]
  },
  {
    id: "polarimetres",
    letter: "P",
    name: "Polarimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.scientific,
    description: "Polarimètres portables et digitaux pour la mesure du pouvoir rotatoire en pharmacie, chimie et agroalimentaire.",
    subcategories: [
      "Polarimètre portable",
      "Polarimètre digital"
    ]
  },
  {
    id: "pompes",
    letter: "P",
    name: "Pompes",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Pompes à vide, péristaltiques et pompes de transfert adaptées à la filtration, l'évaporation et le transvasement.",
    subcategories: [
      "Pompes péristaltiques",
      "Pompes à vide",
      "Pompes à mains",
      "Pompes à pieds",
      "Pompes vide-fût",
      "Trompe à eau"
    ]
  },
  {
    id: "produits-chimiques-reactifs",
    letter: "P",
    name: "Produits chimiques & Réactifs",
    familyId: "produits-chimiques",
    familyLabel: "Produits chimiques",
    image: IMG.chimie,
    description: "Solvants analytiques HPLC, acides de haute pureté, solutions tampons étalons et milieux de culture microbiologiques.",
    subcategories: [
      "Solvants purs & grade HPLC",
      "Acides, bases & sels analytiques",
      "Solutions tampons & étalons certifiés",
      "Milieux de culture microbiologiques"
    ]
  },

  // ===================== R =====================
  {
    id: "rampes-de-filtration",
    letter: "R",
    name: "Rampes de filtration",
    familyId: "filtration",
    familyLabel: "Filtration",
    image: IMG.chimie,
    description: "Systèmes de filtration sous vide, rampes inox multi-postes, entonnoirs et membranes stériles pour la microbiologie.",
    subcategories: [
      "Système de filtration individuelle en verre",
      "Rampes de filtration Microsart",
      "Entonnoir Biosart 250",
      "Entonnoirs et membranes Biosart 100"
    ]
  },
  {
    id: "refractometres",
    letter: "R",
    name: "Réfractomètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Réfractomètres optiques, numériques et d'Abbe pour la mesure de l'indice de réfraction et du degré Brix.",
    subcategories: [
      "Réfractomètres à main",
      "Réfractomètres numériques",
      "Réfractomètre Abbe",
      "Réfractomètres de paillasse"
    ]
  },
  {
    id: "refrigerateurs",
    letter: "R",
    name: "Réfrigérateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.pharma,
    description: "Réfrigérateurs de laboratoire à température régulée et sécurisée pour réactifs et échantillons biologiques.",
    subcategories: [
      "Réfrigérateurs de laboratoire"
    ]
  },

  // ===================== S =====================
  {
    id: "salinometres",
    letter: "S",
    name: "Salinomètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Salinomètres numériques pour la mesure rapide de la teneur en sel en agroalimentaire et contrôle des eaux.",
    subcategories: [
      "Salinomètres portables & de paillasse"
    ]
  },
  {
    id: "spectrophotometres",
    letter: "S",
    name: "Spectrophotomètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.scientific,
    description: "Spectrophotomètres UV-Visible mono et double faisceau pour les analyses photométriques et dosages précis.",
    subcategories: [
      "Spectrophotomètres UV-VIS de paillasse",
      "Cuves & accessoires optiques"
    ]
  },
  {
    id: "sterilisateurs",
    letter: "S",
    name: "Stérilisateurs",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.robolab,
    description: "Stérilisateurs à chaleur sèche pour la stérilisation de la verrerie et des instruments métalliques.",
    subcategories: [
      "Stérilisateurs à convection naturelle",
      "Stérilisateurs à convection forcée"
    ]
  },

  // ===================== T =====================
  {
    id: "tamiseuses",
    letter: "T",
    name: "Tamiseuses",
    familyId: "equipements",
    familyLabel: "Équipements",
    image: IMG.equipements,
    description: "Tamiseuses vibrantes analytiques et tamis de contrôle certifiés ISO pour l'analyse granulométrique.",
    subcategories: [
      "Tamiseuses analytiques",
      "Tamis de contrôle inox"
    ]
  },
  {
    id: "testeur-d-huile",
    letter: "T",
    name: "Testeur d’huile",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Testeurs numériques rapides de la qualité des huiles de friture (% TPM) pour la sécurité alimentaire.",
    subcategories: [
      "Testeurs d'huile de friture"
    ]
  },
  {
    id: "texturometre",
    letter: "T",
    name: "Texturomètre",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.scientific,
    description: "Analyseurs de texture pour caractériser la fermeté, la viscosité et la consistance des produits alimentaires ou cosmétiques.",
    subcategories: [
      "Texturomètres de laboratoire"
    ]
  },
  {
    id: "thermohygrometre",
    letter: "T",
    name: "Thermohygromètre",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Instruments de surveillance précise de la température ambiante et de l'humidité relative en laboratoire.",
    subcategories: [
      "Thermohygromètres portables & muraux"
    ]
  },
  {
    id: "thermometres",
    letter: "T",
    name: "Thermomètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Gamme complète de thermomètres de référence, sondes, infrarouges et systèmes d'enregistrement continu.",
    subcategories: [
      "Thermomètres en verre",
      "Thermomètres de poche",
      "Thermomètres muraux",
      "Thermomètres à sonde Testo",
      "Thermomètres à sonde Ebro",
      "Thermomètres infrarouges",
      "Enregistreurs Testo",
      "Enregistreurs Proges",
      "Surveillance et alarmes en temps réel"
    ]
  },
  {
    id: "titrateurs",
    letter: "T",
    name: "Titrateurs",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.chimie,
    description: "Titrateurs automatiques potentiométriques et Karl Fischer pour des dosages chimiques hautement reproductibles.",
    subcategories: [
      "Titrateurs Titroline 5000",
      "Titrateurs Titroline 7000",
      "Titrateurs Titroline 7500",
      "Titrateurs Titralab"
    ]
  },
  {
    id: "turbidimetres",
    letter: "T",
    name: "Turbidimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.instruments,
    description: "Turbidimètres portatifs et de paillasse conformes ISO 7027 / EPA pour l'analyse de turbidité des eaux.",
    subcategories: [
      "Turbidimètres portatifs",
      "Turbidimètres de paillasse"
    ]
  },

  // ===================== V =====================
  {
    id: "viscosimetres",
    letter: "V",
    name: "Viscosimètres",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.scientific,
    description: "Viscosimètres rotatifs analogiques, digitaux et rhéomètres de référence pour le contrôle rhéologique.",
    subcategories: [
      "Viscosimètres analogiques",
      "Viscosimètres DVE",
      "Viscosimètres DV1M",
      "Viscosimètres / Rhéomètres DV2T"
    ]
  },
  {
    id: "volunometre",
    letter: "V",
    name: "Volunomètre",
    familyId: "instruments",
    familyLabel: "Instruments",
    image: IMG.research,
    description: "Appareils de mesure précise du volume et de la densité apparente pour l'industrie agroalimentaire et la boulangerie.",
    subcategories: [
      "Volunomètres de laboratoire"
    ]
  }
];

export type LabSectorId =
  | "agroalimentaire"
  | "pharmaceutique"
  | "eaux-environnement"
  | "chimie-industrie"
  | "microbiologie";

export interface LabSector {
  id: LabSectorId;
  label: string;
  shortDesc: string;
}

export const LAB_SECTORS: LabSector[] = [
  {
    id: "agroalimentaire",
    label: "Agroalimentaire",
    shortDesc: "Contrôle laitier, humidité, protéines, hygiène"
  },
  {
    id: "pharmaceutique",
    label: "Pharmaceutique",
    shortDesc: "Pesée analytique, stabilité ICH, salles propres"
  },
  {
    id: "eaux-environnement",
    label: "Eaux & Environnement",
    shortDesc: "pH, conductivité, turbidité, DBO, filtration"
  },
  {
    id: "chimie-industrie",
    label: "Chimie & Industrie",
    shortDesc: "Synthèse, titration, sécurité, thermique"
  },
  {
    id: "microbiologie",
    label: "Microbiologie",
    shortDesc: "Incubation, stérilisation, microscopie, air"
  }
];

const SECTOR_RUBRIQUE_MAP: Record<LabSectorId, string[]> = {
  agroalimentaire: [
    "analyseurs-o2-co2",
    "atp-metres",
    "aw-metres",
    "bains-marie",
    "balances",
    "broyeurs",
    "centrifugeuses",
    "chloruremetre",
    "cryoscopes",
    "desinsectiseurs",
    "dessiccateurs",
    "diluteurs-gravimetriques",
    "doseurs-de-proteines",
    "ensemenceur-spiral",
    "extracteurs",
    "fibres",
    "kjeldahl",
    "ph-metres",
    "refractometres",
    "salinometres",
    "testeur-d-huile",
    "texturometre",
    "thermometres",
    "volunometre"
  ],
  pharmaceutique: [
    "armoires-de-securite",
    "armoires-refrigerees",
    "autoclaves",
    "balances",
    "biocollecteurs",
    "centrifugeuses",
    "compteurs-de-particules",
    "congelateurs",
    "enceintes-climatiques",
    "etuves-universelles",
    "hottes-chimiques",
    "hottes-microbiologiques",
    "laveurs",
    "lyophilisateurs",
    "micropipettes",
    "osmoseurs",
    "ph-metres",
    "polarimetres",
    "produits-chimiques-reactifs",
    "refrigerateurs",
    "spectrophotometres",
    "thermohygrometre",
    "thermometres",
    "titrateurs",
    "viscosimetres"
  ],
  "eaux-environnement": [
    "chloruremetre",
    "colorimetres",
    "conductimetres",
    "demineralisateur",
    "distillateurs",
    "etuves-refrigerees",
    "floculateurs",
    "multiparametres-de-paillasse",
    "multiparametres-portables",
    "osmoseurs",
    "oxymetres",
    "ph-metres",
    "pompes",
    "produits-chimiques-reactifs",
    "rampes-de-filtration",
    "salinometres",
    "spectrophotometres",
    "thermometres",
    "titrateurs",
    "turbidimetres"
  ],
  "chimie-industrie": [
    "agitateurs",
    "armoires-de-securite",
    "bains-a-ultrasons",
    "bains-cryothermostates",
    "bains-thermostates",
    "balances",
    "chiller",
    "densimetres",
    "distillateurs",
    "distributeurs",
    "etuves-universelles",
    "evaporateurs-rotatifs",
    "fours-a-moufle",
    "hottes-chimiques",
    "plaques-chauffantes",
    "polarimetres",
    "pompes",
    "produits-chimiques-reactifs",
    "refractometres",
    "spectrophotometres",
    "tamiseuses",
    "titrateurs",
    "viscosimetres"
  ],
  microbiologie: [
    "agitateurs",
    "armoires-refrigerees",
    "atp-metres",
    "autoclaves",
    "auxiliaires-de-pipetage",
    "bains-marie",
    "becs-bunsen",
    "biocollecteurs",
    "centrifugeuses",
    "compteurs-de-colonies",
    "congelateurs",
    "diluteurs-gravimetriques",
    "ensemenceur-spiral",
    "etuves-bacteriologiques",
    "etuves-refrigerees",
    "hottes-microbiologiques",
    "incubateurs",
    "laveurs",
    "micropipettes",
    "microscopes",
    "rampes-de-filtration",
    "refrigerateurs",
    "sterilisateurs"
  ]
};

export function rubriqueMatchesSector(rubriqueId: string, sector: LabSectorId | "all"): boolean {
  if (sector === "all") return true;
  return SECTOR_RUBRIQUE_MAP[sector]?.includes(rubriqueId) ?? false;
}

