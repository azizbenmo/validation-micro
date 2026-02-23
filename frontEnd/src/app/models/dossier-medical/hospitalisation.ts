export interface Hospitalisation {
  id?: number;
  patientId: number;
  dateEntree: string;
  dateSortie?: string;
  motif: string;
  statut?: string;
}
