export interface ImagerieMedicale {
  id?: number;
  patientId: number;
  typeImagerie: string;
  dateExamen: string;
  resultat?: string;
  fichierUrl?: string;
}
