export type CaseType =
  | 'Personal Injury'
  | 'Car Accident'
  | 'Slip & Fall'
  | 'Medical Malpractice';

export interface CaseResult {
  id: number;
  title: string;
  caseType: CaseType;
  settlementAmount: number;
  caseDuration: number;
  clientCity: string;
  clientState: string;
  caseYear: number;
  excerpt: string;
  slug: string;
}
