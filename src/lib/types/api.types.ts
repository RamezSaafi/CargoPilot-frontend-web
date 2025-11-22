// =================================================================
// This file is the "contract" defining the shape of data from your backend API.
// =================================================================

// --- 1. GENERIC & COMMON TYPES ---
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Utilisateur {
  id: string;
  fullName: string;
  email: string;
  profilePictureUrl?: string | null;
  userType: 'SousAdmin' | 'Chauffeur';
  status: 'Actif' | 'Inactif';
  createdAt: string;
  updatedAt: string;
}


// --- 2. SUPPORTING ENTITY TYPES ---
export interface DocumentChauffeur {
  id: number;
  documentType: string;
  fileUrl: string; // This is the PATH
  expirationDate: string | null;
  createdAt: string;
}

export interface Formation {
  id: number;
  formationName: string;
  description: string | null;
  dateCompleted: string | null;
}

export interface Incident {
  id: number;
  incidentType: string;
  date: string;
  description: string;
  fileUrl: string | null;
  chauffeur: { utilisateur: { fullName: string } };
  mission: { missionCode: string } | null;
}

export interface Entretien {
    id: number;
    typeEntretien: string;
    dateEntretien: string;
    dateProchainEntretien: string | null;
    notes: string | null;
}

export interface DocumentVehicule {
    id: number;
    documentType: string;
    fileUrl: string; // PATH
    dateExpiration: string | null;
}

// --- 3. CORE "LIST ITEM" TYPES (for table views) ---

export interface ChauffeurListItem {
  id: number;
  chauffeurCode: string;
  createdAt: string;
  utilisateur: {
    fullName: string;
    email: string;
    status: 'Actif' | 'Inactif';
  };
}

export interface ClientListItem {
  id: number;
  companyName: string;
  contactName: string | null;
  email: string;
  status: string | null;
  // --- ADD THESE TO MATCH YOUR SCREENSHOT ---
  phoneNumber?: string | null; 
  address?: string | null;
  createdAt: string
}

export interface VehiculeListItem {
  id: number;
  immatriculation: string;
  marque: string | null;
  typeVehicule: string | null;
  chauffeurActuel: {
    utilisateur: {
      fullName: string;
    };
  } | null;
}

export interface CarteListItem {
  id: number;
  cardNumber: string;
  cardType: 'gazole' | 'peage';
  status: 'Active' | 'Inactive';
  expirationDate: string | null;
  chauffeur: {
    utilisateur: {
      fullName: string;
    };
  } | null;
}

export interface MissionListItem {
    id: number;
    missionCode: string;
    status: 'Programme' | 'En_cours' | 'Termine' | 'Annule';
    dateDepart: string | null;
    client: { companyName: string } | null;
    chauffeurDepart: { utilisateur: { fullName: string } } | null;
    vehiculeDepart: { immatriculation: string; marque: string | null } | null;
    createdAt: string;
}

export interface ContactMessage {
    id: number;
    name: string;
    email: string;
    message: string;
    status: 'Nouveau' | 'Lu';
    createdAt: string;
}

export interface UserListItem extends Utilisateur {}

export interface ExpenseListItem {
  id: number;
  amount: number;
  category: string;
  description: string | null;
  date: string;
}

export interface ExpenseDetail {
  id: number;
  amount: number; // Prisma Decimal is serialized to number
  category: string;
  description: string | null;
  date: string; // ISO Date String

  // --- Relations from `include` ---

  /** The full mission object, if the expense is linked to one. */
  mission: {
    id: number;
    missionCode: string;
    status: 'Programme' | 'En_cours' | 'Termine' | 'Annule';
    // Add any other fields from the Mission model you might need
  } | null;

  /** The full vehicle object, if the expense is linked to one. */
  vehicule: {
    id: number;
    immatriculation: string;
    marque: string | null;
    typeVehicule: string | null;
  } | null;

  /** The full chauffeur and user profile, if the expense is linked to one. */
  chauffeur: {
    id: number;
    chauffeurCode: string;
    utilisateur: Utilisateur; // Re-uses the base Utilisateur type
  } | null;
}

// --- 4. CORE "DETAIL" TYPES (for detail pages) ---

export interface ChauffeurDetail {
  id: number;
  chauffeurCode: string;
  birthDate: string | null;
  address: string | null;
  
  
  // --- Administrative / License Info ---
  licenseNumber: string | null;
  licenseCategory: string | null;      // e.g., "C", "CE"
  licenseIssueDate: string | null;
  driverCardValidity: string | null;   // e.g., Expiration date of driver card
  tachographNumber: string | null;
  
  // --- Medical & Safety ---
  medicalExamDate: string | null;
  medicalExamResult: 'Apte' | 'Inapte' | null;
  
  // --- HR / Contract Info ---
  contractType: string | null;         // e.g., "CDI", "CDD"
  contractStartDate: string | null;
  salaryDetails: string | null;
  workHours: string | null;            // e.g., "35h", "Variable"
  
  // --- Status & Performance ---
  currentStatus: string | null;        // e.g., "En mission", "Disponible"
  performance: string | null;          // e.g., "4.8/5"

  // --- Meta ---
  createdAt: string;
  updatedAt: string;
  utilisateurId: string;

  // --- Relations ---
  utilisateur: Utilisateur;
  documents: DocumentChauffeur[];
  formations: Formation[];
  incidents: Incident[];
  missionsAsChauffeurDepart: MissionListItem[];
  currentVehicle: VehiculeListItem | null;
}

export interface ClientDetail extends ClientListItem {
  missions: MissionListItem[];
}

export interface VehiculeDetail extends VehiculeListItem {
    // ... all other primitive vehicle fields
    affectations: {
        dateDebutAffectation: string;
        dateFinAffectation: string | null;
        chauffeur: { utilisateur: { fullName: string } };
    }[];
    entretiens: Entretien[];
    documents: DocumentVehicule[];
}

export interface MissionDetail extends MissionListItem {
    // ... all other primitive mission fields
    chauffeurArrivee: { utilisateur: { fullName: string } } | null;
    vehiculeArrivee: { immatriculation: string } | null;
    etapes: { ordre: number; lieu: string; }[];
    documents: { typeDocument: string; fileUrl: string; }[];
}

export interface CarteDetail extends CarteListItem {
  chauffeur: {
    id: number;
    chauffeurCode: string;
    utilisateur: Utilisateur;
  } | null;
}


// --- 5. DASHBOARD TYPE ---

export interface DashboardAnalytics {
  kpis: {
    missionsEnCours: number;
    missionsTerminees: number;
    incidentsSignales: number;
    moyenneConsommation: number;
  };
  missionsGlobales: {
    date: string;
    missionsRealisees: number;
    missionsEnRetard: number;
  }[];
  expenseStatistics: {
    category: string;
    percentage: number;
  }[];
  tempsMoyenMission: {
    month: string;
    averageDurationMinutes: number;
  }[];
}