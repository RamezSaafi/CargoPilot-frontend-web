import apiClient from './apiClient';
import type {
  PaginatedResponse, ChauffeurListItem, ChauffeurDetail, ClientListItem, ClientDetail,
  VehiculeListItem, VehiculeDetail, MissionListItem, MissionDetail, CarteListItem, CarteDetail,
  DashboardAnalytics, ContactMessage, UserListItem, Utilisateur, DocumentChauffeur, Formation, Incident, Entretien, DocumentVehicule, ExpenseListItem, ExpenseDetail 
} from './types/api.types';

// --- Frontend DTO Types (matching backend DTOs) ---
export type ApiQueryDto = { [key: string]: any; };
export type CreateChauffeurDto = { email: string; password: string; fullName: string; chauffeurCode: string; activerAccesMobile?: boolean; birthDate?: string; licenseNumber?: string; };
export type CreateClientDto = { companyName: string; email: string; contactName?: string; status?: string; };
export type UpdateClientDto = Partial<CreateClientDto>;
export type CreateVehiculeDto = { immatriculation: string; marque?: string; etatActuel?: string; };
export type UpdateVehiculeDto = Partial<CreateVehiculeDto> & { chauffeurActuelId?: number | null };
export type CreateMissionDto = { missionCode: string; missionType: string; status: string; clientId: number; chauffeurDepartId: number; vehiculeDepartId: number; };
export type UpdateUserStatusDto = { status: 'Actif' | 'Inactif' };
export type UpdateMyPasswordDto = { currentPassword: string; newPassword: string; };
export type CreateExpenseDto = { amount: number; category: string; date: string; description?: string; };
export type CreateFormationDto = { formationName: string; description?: string; dateCompleted?: string; };
export type CreateIncidentDto = { incidentType: string; date: string; description: string; missionId?: number; };
export type CreateEntretienDto = { typeEntretien: string; dateEntretien: string; dateProchainEntretien?: string; };
export type UpdateEntretienDto = Partial<CreateEntretienDto>;
export type UpdateMissionStatusDto = { status: 'Programme' | 'En_cours' | 'Termine' | 'Annule'; };
export type CreateContactMessageDto = { name: string; email: string; message: string; };
export type UpdateCarteDto = { cardNumber?: string; cardType?: 'gazole' | 'peage'; status?: 'Active' | 'Inactive'; expirationDate?: string; chauffeurId?: number | null; };
export type CreateCarteDto = { cardNumber: string; cardType: 'gazole' | 'peage'; status: 'Active' | 'Inactive'; expirationDate?: string; chauffeurId?: number; };
export type UpdateMessageStatusDto = { status: 'Nouveau' | 'Lu'; };
export type CreateSousAdminDto = {
  email: string;
  password: string;
  fullName: string;
};
// --- The Main API Service Object ---
export const api = {
  // === Dashboard Module ===
  dashboard: {
    getAnalytics: (): Promise<DashboardAnalytics> => apiClient.get('/admin/dashboard/analytics').then(res => res.data),
  },

  // === Users Module ===
  users: {
    list: (): Promise<UserListItem[]> => apiClient.get('/admin/users').then(res => res.data),
    // NEW: Get single user by ID
    getById: (id: string): Promise<Utilisateur> => apiClient.get(`/admin/users/${id}`).then(res => res.data),
    createSousAdmin: (data: CreateSousAdminDto): Promise<Utilisateur> => apiClient.post('/admin/users/sous-admin', data).then(res => res.data),
    update: (id: string, data: Partial<CreateSousAdminDto>): Promise<Utilisateur> => apiClient.patch(`/admin/users/${id}`, data).then(res => res.data),
    updateStatus: (id: string, data: UpdateUserStatusDto): Promise<Utilisateur> => apiClient.patch(`/admin/users/${id}/status`, data).then(res => res.data),
    updateMyPassword: (data: UpdateMyPasswordDto): Promise<{ message: string }> => apiClient.patch('/admin/users/me/password', data).then(res => res.data),
     uploadProfilePicture: (file: File): Promise<Utilisateur> => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.patch('/admin/users/me/upload-picture', formData).then(res => res.data);
    },
  },

  // === Chauffeurs Module ===
  chauffeurs: {
    list: (params: ApiQueryDto = {}): Promise<PaginatedResponse<ChauffeurListItem>> => apiClient.get('/admin/chauffeurs', { params }).then(res => res.data),
    listSimple: (): Promise<ChauffeurListItem[]> => apiClient.get('/admin/chauffeurs', { params: { limit: 100 } }).then(res => res.data.data),
    getById: (id: number): Promise<ChauffeurDetail> => apiClient.get(`/admin/chauffeurs/${id}`).then(res => res.data),
    create: (data: CreateChauffeurDto): Promise<ChauffeurDetail> => apiClient.post('/admin/chauffeurs', data).then(res => res.data),
    uploadProfilePicture: (id: number, file: File): Promise<ChauffeurDetail> => {
      const formData = new FormData();
      formData.append('file', file);
      return apiClient.patch(`/admin/chauffeurs/${id}/upload-picture`, formData).then(res => res.data);
    },
    uploadDocument: (id: number, data: { file: File, documentType: string, expirationDate?: string }): Promise<DocumentChauffeur> => {
        const formData = new FormData();
        formData.append('file', data.file);
        formData.append('documentType', data.documentType);
        if (data.expirationDate) formData.append('expirationDate', data.expirationDate);
        return apiClient.patch(`/admin/chauffeurs/${id}/upload-document`, formData).then(res => res.data);
    },
    getDocumentUrl: (docId: number): Promise<{ url: string }> => apiClient.get(`/admin/chauffeurs/document/${docId}/view`).then(res => res.data),
    addFormation: (chauffeurId: number, data: CreateFormationDto): Promise<Formation> => apiClient.post(`/admin/chauffeurs/${chauffeurId}/formations`, data).then(res => res.data),
    addIncident: (chauffeurId: number, data: CreateIncidentDto): Promise<Incident> => apiClient.post(`/admin/chauffeurs/${chauffeurId}/incidents`, data).then(res => res.data),
    getMyProfile: (): Promise<ChauffeurDetail> => apiClient.get('/mobile/chauffeurs/me').then(res => res.data),
    remove: (id: number): Promise<void> => apiClient.delete(`/admin/chauffeurs/${id}`).then(res => res.data), 
  },

  // === Clients Module ===
  clients: {
    list: (params: ApiQueryDto = {}): Promise<PaginatedResponse<ClientListItem>> => apiClient.get('/admin/clients', { params }).then(res => res.data),
    getById: (id: number): Promise<ClientDetail> => apiClient.get(`/admin/clients/${id}`).then(res => res.data),
    create: (data: CreateClientDto): Promise<ClientListItem> => apiClient.post('/admin/clients', data).then(res => res.data),
    update: (id: number, data: UpdateClientDto): Promise<ClientListItem> => apiClient.patch(`/admin/clients/${id}`, data).then(res => res.data),
    remove: (id: number): Promise<void> => apiClient.delete(`/admin/clients/${id}`).then(res => res.data),
    uploadProfilePicture: (id: number, file: File): Promise<ClientDetail> => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.patch(`/admin/clients/${id}/upload-picture`, formData).then(res => res.data);
    },
  },

  // === Vehicules Module ===
  vehicules: {
    list: (params: ApiQueryDto = {}): Promise<PaginatedResponse<VehiculeListItem>> => apiClient.get('/admin/vehicules', { params }).then(res => res.data),
    getById: (id: number): Promise<VehiculeDetail> => apiClient.get(`/admin/vehicules/${id}`).then(res => res.data),
    create: (data: CreateVehiculeDto): Promise<VehiculeDetail> => apiClient.post('/admin/vehicules', data).then(res => res.data),
    update: (id: number, data: UpdateVehiculeDto): Promise<VehiculeDetail> => apiClient.patch(`/admin/vehicules/${id}`, data).then(res => res.data),
    uploadPhoto: (id: number, file: File): Promise<VehiculeDetail> => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.patch(`/admin/vehicules/${id}/upload-photo`, formData).then(res => res.data);
    },
    uploadDocument: (id: number, data: { file: File, documentType: string }): Promise<DocumentVehicule> => {
        const formData = new FormData();
        formData.append('file', data.file);
        formData.append('documentType', data.documentType);
        return apiClient.patch(`/admin/vehicules/${id}/upload-document`, formData).then(res => res.data);
    },
    getDocumentUrl: (docId: number): Promise<{ url: string }> => apiClient.get(`/admin/vehicules/document/${docId}/view`).then(res => res.data),
    addEntretien: (vehiculeId: number, data: CreateEntretienDto): Promise<Entretien> => apiClient.post(`/admin/vehicules/${vehiculeId}/entretiens`, data).then(res => res.data),
    updateEntretien: (entretienId: number, data: UpdateEntretienDto): Promise<Entretien> => apiClient.patch(`/admin/vehicules/entretiens/${entretienId}`, data).then(res => res.data),
    removeEntretien: (entretienId: number): Promise<void> => apiClient.delete(`/admin/vehicules/entretiens/${entretienId}`).then(res => res.data),
  },

  // === Missions Module ===
  missions: {
    listAdmin: (params: ApiQueryDto = {}): Promise<PaginatedResponse<MissionListItem>> => apiClient.get('/admin/missions', { params }).then(res => res.data),
    getByIdAdmin: (id: number): Promise<MissionDetail> => apiClient.get(`/admin/missions/${id}`).then(res => res.data),
    create: (data: CreateMissionDto): Promise<MissionDetail> => apiClient.post('/admin/missions', data).then(res => res.data),
    getMyActiveMissions: (): Promise<MissionListItem[]> => apiClient.get('/mobile/missions/my-active').then(res => res.data),
    updateStatusByChauffeur: (id: number, data: UpdateMissionStatusDto): Promise<MissionDetail> => apiClient.patch(`/mobile/missions/${id}/status`, data).then(res => res.data),
  },
  
  // === Cartes Module ===
  cartes: {
    list: (params: ApiQueryDto = {}): Promise<PaginatedResponse<CarteListItem>> => apiClient.get('/admin/cartes', { params }).then(res => res.data),
    getById: (id: number): Promise<CarteDetail> => apiClient.get(`/admin/cartes/${id}`).then(res => res.data),
    create: (data: CreateCarteDto): Promise<CarteDetail> => apiClient.post('/admin/cartes', data).then(res => res.data),
    update: (id: number, data: UpdateCarteDto): Promise<CarteDetail> => apiClient.patch(`/admin/cartes/${id}`, data).then(res => res.data),
    remove: (id: number): Promise<void> => apiClient.delete(`/admin/cartes/${id}`).then(res => res.data),
},

  // === Incidents Module ===
  incidents: {
    createByChauffeur: (data: CreateIncidentDto): Promise<Incident> => apiClient.post('/mobile/incidents', data).then(res => res.data),
  },

  // === Public Contact Module ===
  contact: {
    listAdmin: (params: ApiQueryDto = {}): Promise<PaginatedResponse<ContactMessage>> => apiClient.get('/admin/contact', { params }).then(res => res.data),
    updateStatus: (id: number, data: UpdateMessageStatusDto): Promise<ContactMessage> => apiClient.patch(`/admin/contact/${id}/status`, data).then(res => res.data),
    remove: (id: number): Promise<void> => apiClient.delete(`/admin/contact/${id}`).then(res => res.data),
    submit: (data: CreateContactMessageDto): Promise<{ message: string }> => apiClient.post('/contact', data).then(res => res.data),
  },
};