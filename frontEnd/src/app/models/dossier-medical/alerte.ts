export interface Alerte {
  id?: number;
  patientId: number;
  typeAlerte: string;
  niveau: string;
  message: string;
  dateAlerte: string;
  statut?: string;
}
