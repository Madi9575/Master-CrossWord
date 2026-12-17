export type ArrowDirection =
  | 'right'
  | 'down'
  | 'down-right'
  | 'right-down'
  | 'up-right'
  | 'left-down';

export type DifficultyTier = 'Facile' | 'Difficile' | 'Expert';

export interface PuzzleWord {
  id: string;
  word: string;
  clue: string;
  illustration?: string;
  clueOverlay?: string;
  isPartial?: boolean;
  dir: 'H' | 'V';
  startRow: number;
  startCol: number;
  clueRow: number;
  clueCol: number;
  arrow: ArrowDirection;
}

export interface PuzzleDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: DifficultyTier;
  illustration: string;
  rows: number;
  cols: number;
  words: PuzzleWord[];
  doubleWordCellKeys?: string[];
  generationNonce?: string;
}

export const PUZZLES: PuzzleDefinition[] = [
  {
    "id": "premier-pas",
    "number": 1,
    "title": "Grille 1",
    "subtitle": "Culture & Évasion",
    "difficulty": "Facile",
    "illustration": "/illustrations/tele.png",
    "rows": 6,
    "cols": 6,
    "words": [
      {
        "id": "w-1",
        "word": "SOIE",
        "clue": "Tissu précieux",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "OPERA",
        "clue": "Théâtre lyrique",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "TELE",
        "clue": "Écran du salon",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/tele.png"
      },
      {
        "id": "w-4",
        "word": "SPORT",
        "clue": "Activité physique",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-5",
        "word": "IDEAL",
        "clue": "Perfection rêvée",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "LAC",
        "clue": "Eau douce entourée de terre",
        "dir": "V",
        "startRow": 2,
        "startCol": 5,
        "clueRow": 1,
        "clueCol": 5,
        "arrow": "down",
        "illustration": "/illustrations/lac.png"
      }
    ]
  },
  {
    "id": "douce-evasion",
    "number": 2,
    "title": "Grille 2",
    "subtitle": "Notes & Nature",
    "difficulty": "Facile",
    "illustration": "/illustrations/piano.png",
    "rows": 6,
    "cols": 6,
    "words": [
      {
        "id": "w-1",
        "word": "LOGE",
        "clue": "Cabine d’artiste",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "PIANO",
        "clue": "Instrument à touches",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/piano.png"
      },
      {
        "id": "w-3",
        "word": "NETTE",
        "clue": "Propre et précise",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "LAPIN",
        "clue": "Grandes oreilles",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down",
        "illustration": "/illustrations/lapin.png"
      },
      {
        "id": "w-5",
        "word": "GEANT",
        "clue": "Être colossal",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "ROUE",
        "clue": "Cercle qui tourne",
        "dir": "V",
        "startRow": 2,
        "startCol": 5,
        "clueRow": 1,
        "clueCol": 5,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "saveurs-ete",
    "number": 3,
    "title": "Grille 3",
    "subtitle": "Vie de Campagne",
    "difficulty": "Facile",
    "illustration": "/illustrations/vache.png",
    "rows": 7,
    "cols": 7,
    "words": [
      {
        "id": "w-1",
        "word": "VACHE",
        "clue": "Donne du bon lait",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/vache.png"
      },
      {
        "id": "w-2",
        "word": "SECRET",
        "clue": "Bien gardé",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "ECOLE",
        "clue": "Lieu d’apprentissage",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "VESTE",
        "clue": "Habit de mi-saison",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-5",
        "word": "COCHON",
        "clue": "Animal rose de ferme",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "ELEVE",
        "clue": "Apprend en classe",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "jardin-malin",
    "number": 4,
    "title": "Grille 4",
    "subtitle": "Esprit & Lumière",
    "difficulty": "Facile",
    "illustration": "/illustrations/lampe.png",
    "rows": 7,
    "cols": 7,
    "words": [
      {
        "id": "w-1",
        "word": "LANDE",
        "clue": "Plaine de bruyères",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "MOTEUR",
        "clue": "Cœur mécanique",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "EUROPE",
        "clue": "Vieux continent",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "LAMPE",
        "clue": "Diffuse la lumière",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down",
        "illustration": "/illustrations/lampe.png"
      },
      {
        "id": "w-5",
        "word": "NATURE",
        "clue": "Faune et flore",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "EQUIPE",
        "clue": "Groupe de joueurs",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "escapade",
    "number": 5,
    "title": "Grille 5",
    "subtitle": "Soleil d’Italie",
    "difficulty": "Difficile",
    "illustration": "/illustrations/soleil.png",
    "rows": 7,
    "cols": 7,
    "words": [
      {
        "id": "w-1",
        "word": "SIGNAL",
        "clue": "Message ou feu",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "LUTTE",
        "clue": "Combat sportif",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "ITALIE",
        "clue": "Pays en forme de botte",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "SOLEIL",
        "clue": "Astre du jour",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down",
        "illustration": "/illustrations/soleil.png"
      },
      {
        "id": "w-5",
        "word": "GATEAU",
        "clue": "Dessert d’anniversaire",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "AVENIR",
        "clue": "Temps futur",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "melodie",
    "number": 6,
    "title": "Grille 6",
    "subtitle": "Saveurs d’Été",
    "difficulty": "Difficile",
    "illustration": "/illustrations/pomme.png",
    "rows": 7,
    "cols": 7,
    "words": [
      {
        "id": "w-1",
        "word": "POMME",
        "clue": "Fruit croquant",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/pomme.png"
      },
      {
        "id": "w-2",
        "word": "RAISIN",
        "clue": "Pousse en grappes",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "SORBET",
        "clue": "Glace aux fruits",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "PHRASE",
        "clue": "Suite de mots",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-5",
        "word": "MAITRE",
        "clue": "Champion expert",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "EPICE",
        "clue": "Saveur exotique",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "horizon-bleu",
    "number": 7,
    "title": "Grille 7",
    "subtitle": "Sous les Étoiles",
    "difficulty": "Difficile",
    "illustration": "/illustrations/marteau.png",
    "rows": 8,
    "cols": 8,
    "words": [
      {
        "id": "w-1",
        "word": "ASTRE",
        "clue": "Corps céleste",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "MARTEAU",
        "clue": "Outil qui frappe",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/marteau.png"
      },
      {
        "id": "w-3",
        "word": "RIENT",
        "clue": "Éclatent de joie",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "REINE",
        "clue": "Souveraine",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "AIMER",
        "clue": "Chérir tendrement",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "ILE",
        "clue": "Terre entourée d’eau",
        "dir": "V",
        "startRow": 5,
        "startCol": 2,
        "clueRow": 4,
        "clueCol": 2,
        "arrow": "down"
      },
      {
        "id": "w-7",
        "word": "TARDE",
        "clue": "Met du temps",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "NON",
        "clue": "Refus net",
        "dir": "V",
        "startRow": 5,
        "startCol": 4,
        "clueRow": 4,
        "clueCol": 4,
        "arrow": "down"
      },
      {
        "id": "w-9",
        "word": "EST",
        "clue": "Où le soleil se lève",
        "dir": "V",
        "startRow": 3,
        "startCol": 5,
        "clueRow": 2,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-10",
        "word": "EURO",
        "clue": "Monnaie européenne",
        "dir": "V",
        "startRow": 2,
        "startCol": 7,
        "clueRow": 1,
        "clueCol": 7,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "esprit-champion",
    "number": 8,
    "title": "Grille 8",
    "subtitle": "Objectif Succès",
    "difficulty": "Difficile",
    "illustration": "/illustrations/camera.png",
    "rows": 8,
    "cols": 8,
    "words": [
      {
        "id": "w-1",
        "word": "SUCCES",
        "clue": "Belle réussite",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "CAMERA",
        "clue": "Filme les scènes",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/camera.png"
      },
      {
        "id": "w-3",
        "word": "MAILLOT",
        "clue": "Tenue de bain ou sport",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "SAGE",
        "clue": "Plein de raison",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "SAC",
        "clue": "Pour porter ses affaires",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "MES",
        "clue": "À moi (plur.)",
        "dir": "V",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 4,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-7",
        "word": "CAMPING",
        "clue": "Vacances sous la tente",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "ROLE",
        "clue": "Personnage joué",
        "dir": "V",
        "startRow": 3,
        "startCol": 5,
        "clueRow": 2,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-9",
        "word": "SPA",
        "clue": "Bain détente",
        "dir": "V",
        "startRow": 1,
        "startCol": 6,
        "clueRow": 0,
        "clueCol": 6,
        "arrow": "down"
      },
      {
        "id": "w-10",
        "word": "ETE",
        "clue": "Saison chaude",
        "dir": "V",
        "startRow": 4,
        "startCol": 7,
        "clueRow": 3,
        "clueCol": 7,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "grand-voyage",
    "number": 9,
    "title": "Grille 9",
    "subtitle": "Jardin Gourmand",
    "difficulty": "Expert",
    "illustration": "/illustrations/avocat.png",
    "rows": 8,
    "cols": 8,
    "words": [
      {
        "id": "w-1",
        "word": "AVOCAT",
        "clue": "Fruit vert crémeux",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/avocat.png"
      },
      {
        "id": "w-2",
        "word": "CUISINE",
        "clue": "Pièce des saveurs",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "VERDURE",
        "clue": "Feuillage abondant",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "RACINE",
        "clue": "Ancre l’arbre au sol",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "ARC",
        "clue": "Arme à flèches",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "VER",
        "clue": "Petit invertébré",
        "dir": "V",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 4,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-7",
        "word": "UNE",
        "clue": "Première page",
        "dir": "V",
        "startRow": 3,
        "startCol": 2,
        "clueRow": 2,
        "clueCol": 2,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "OUI",
        "clue": "Réponse positive",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-9",
        "word": "ROC",
        "clue": "Gros rocher",
        "dir": "V",
        "startRow": 5,
        "startCol": 3,
        "clueRow": 4,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-10",
        "word": "SUD",
        "clue": "Point cardinal chaud",
        "dir": "V",
        "startRow": 3,
        "startCol": 4,
        "clueRow": 2,
        "clueCol": 4,
        "arrow": "down"
      },
      {
        "id": "w-11",
        "word": "AMI",
        "clue": "Copain fidèle",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-12",
        "word": "NORME",
        "clue": "Standard établi",
        "dir": "V",
        "startRow": 3,
        "startCol": 6,
        "clueRow": 2,
        "clueCol": 6,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "septieme-art",
    "number": 10,
    "title": "Grille 10",
    "subtitle": "Clés du Savoir",
    "difficulty": "Expert",
    "illustration": "/illustrations/cle.png",
    "rows": 8,
    "cols": 8,
    "words": [
      {
        "id": "w-1",
        "word": "TEMPLE",
        "clue": "Édifice sacré",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "PARASOL",
        "clue": "Ombre sur la plage",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "SCIENCE",
        "clue": "Savoir expérimental",
        "dir": "H",
        "startRow": 5,
        "startCol": 1,
        "clueRow": 5,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "RESEAU",
        "clue": "Toile connectée",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "TAPIS",
        "clue": "Couvre le parquet",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "CLE",
        "clue": "Ouvre la serrure",
        "dir": "V",
        "startRow": 5,
        "startCol": 2,
        "clueRow": 4,
        "clueCol": 2,
        "arrow": "down",
        "illustration": "/illustrations/cle.png"
      },
      {
        "id": "w-7",
        "word": "MARDI",
        "clue": "Deuxième jour",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "ERE",
        "clue": "Grande époque",
        "dir": "V",
        "startRow": 5,
        "startCol": 4,
        "clueRow": 4,
        "clueCol": 4,
        "arrow": "down"
      },
      {
        "id": "w-9",
        "word": "SON",
        "clue": "Onde audible",
        "dir": "V",
        "startRow": 3,
        "startCol": 5,
        "clueRow": 2,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-10",
        "word": "ECO",
        "clue": "Préfixe nature",
        "dir": "V",
        "startRow": 1,
        "startCol": 6,
        "clueRow": 0,
        "clueCol": 6,
        "arrow": "down"
      },
      {
        "id": "w-11",
        "word": "COU",
        "clue": "Relie tête et tronc",
        "dir": "V",
        "startRow": 5,
        "startCol": 6,
        "clueRow": 4,
        "clueCol": 6,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "nuit-etoilee",
    "number": 11,
    "title": "Grille 11",
    "subtitle": "Provence & Fête",
    "difficulty": "Expert",
    "illustration": "/illustrations/lavande.png",
    "rows": 9,
    "cols": 9,
    "words": [
      {
        "id": "w-1",
        "word": "LECON",
        "clue": "Cours à retenir",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-2",
        "word": "VERDURE",
        "clue": "Feuillage abondant",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "AVENIR",
        "clue": "Temps futur",
        "dir": "H",
        "startRow": 5,
        "startCol": 3,
        "clueRow": 5,
        "clueCol": 2,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "EPAULE",
        "clue": "Haut du bras",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "LAVANDE",
        "clue": "Fleur mauve de Provence",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down",
        "illustration": "/illustrations/lavande.png"
      },
      {
        "id": "w-6",
        "word": "CARNAVAL",
        "clue": "Défilé costumé",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-7",
        "word": "NOUVELLE",
        "clue": "Court récit ou info",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "CHEMIN",
        "clue": "Sentier de promenade",
        "dir": "V",
        "startRow": 1,
        "startCol": 7,
        "clueRow": 0,
        "clueCol": 7,
        "arrow": "down"
      }
    ]
  },
  {
    "id": "maitre-des-mots",
    "number": 12,
    "title": "Grille 12",
    "subtitle": "Défi Prestige",
    "difficulty": "Expert",
    "illustration": "/illustrations/cadeau.png",
    "rows": 9,
    "cols": 9,
    "words": [
      {
        "id": "w-1",
        "word": "CADEAU",
        "clue": "Présent emballé",
        "dir": "H",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 1,
        "clueCol": 0,
        "arrow": "right",
        "illustration": "/illustrations/cadeau.png"
      },
      {
        "id": "w-2",
        "word": "DRAPEAU",
        "clue": "Étendard national",
        "dir": "H",
        "startRow": 3,
        "startCol": 1,
        "clueRow": 3,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-3",
        "word": "MANTEAU",
        "clue": "Vêtement chaud d’hiver",
        "dir": "H",
        "startRow": 5,
        "startCol": 2,
        "clueRow": 5,
        "clueCol": 1,
        "arrow": "right"
      },
      {
        "id": "w-4",
        "word": "LETTRE",
        "clue": "Symbole de l’alphabet",
        "dir": "H",
        "startRow": 7,
        "startCol": 1,
        "clueRow": 7,
        "clueCol": 0,
        "arrow": "right"
      },
      {
        "id": "w-5",
        "word": "CODE",
        "clue": "Suite secrète",
        "dir": "V",
        "startRow": 1,
        "startCol": 1,
        "clueRow": 0,
        "clueCol": 1,
        "arrow": "down"
      },
      {
        "id": "w-6",
        "word": "BLE",
        "clue": "Céréale du pain",
        "dir": "V",
        "startRow": 6,
        "startCol": 1,
        "clueRow": 6,
        "clueCol": 0,
        "arrow": "right-down"
      },
      {
        "id": "w-7",
        "word": "DIAMANTS",
        "clue": "Pierres étincelantes",
        "dir": "V",
        "startRow": 1,
        "startCol": 3,
        "clueRow": 0,
        "clueCol": 3,
        "arrow": "down"
      },
      {
        "id": "w-8",
        "word": "AVENTURE",
        "clue": "Expédition palpitante",
        "dir": "V",
        "startRow": 1,
        "startCol": 5,
        "clueRow": 0,
        "clueCol": 5,
        "arrow": "down"
      },
      {
        "id": "w-9",
        "word": "MURAL",
        "clue": "Accroché au mur",
        "dir": "V",
        "startRow": 2,
        "startCol": 7,
        "clueRow": 1,
        "clueCol": 7,
        "arrow": "down"
      }
    ]
  }
];
