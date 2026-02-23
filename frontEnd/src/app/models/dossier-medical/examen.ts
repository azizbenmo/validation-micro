export interface Examen {
  id?: number;
  patientId: number;
  typeExamen: string;
  valeur: string | number;
  unite?: string;
  dateExamen: string;
}
