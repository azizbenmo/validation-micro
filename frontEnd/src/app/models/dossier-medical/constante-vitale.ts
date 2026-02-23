export interface ConstanteVitale {
  id?: number;
  patientId: number;
  typeConstante: string;
  valeur: number | string;
  unite?: string;
  dateMesure: string;
}
