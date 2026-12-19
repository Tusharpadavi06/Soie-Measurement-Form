export type ProductCategory =
  | 'Bra'
  | 'Panty'
  | 'Shapewear'
  | 'Swimwear'
  | 'Activewear'
  | 'Cycling';

export interface ClientInfo {
  fullName: string;
  contactNumber: string;
  email: string;
}

export interface BraFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  braTypes: string[];
  padding: string;
  wire: string;
  preference: string;
  underbustRange: string;
  bandSize: number | null;
  overbustRange: string;
  cupSize: string;
  recommendedSize: string;
}

export interface PantyFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  pantyTypes: string[];
  rises: string[];
  preference: string;
  hipRange: string;
  recommendedSize: string;
}

export interface ShapewearFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  shapewearTypes: string[];
  preference: string;
  hipRange: string;
  recommendedSize: string;
}

export interface SwimwearFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  swimwearTypes: string[];
  preference: string;
  measurementRange: string;
  recommendedSize: string;
}

export interface ActivewearFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  activewearTypes: string[];
  preference: string;
  measurementRange: string;
  recommendedSize: string;
}

export interface CyclingFormData {
  currentSize: string;
  brandsUsed: string;
  styleNumber: string;
  cyclingTypes: string[];
  preference: string;
  waistCm?: string;
  measurementRange: string;
  recommendedSize: string;
}

export interface ConsultationSubmission {
  id: string;
  timestampIST: string;
  isoTimestamp: string;
  selectedProducts: ProductCategory[];
  client: ClientInfo;
  bra: BraFormData | null;
  panty: PantyFormData | null;
  shapewear: ShapewearFormData | null;
  swimwear: SwimwearFormData | null;
  activewear: ActivewearFormData | null;
  cycling: CyclingFormData | null;
  sampleInterests: string[];
  deliveryStatus?: {
    pdfGenerated: boolean;
    emailSent: boolean;
    emailNote: string;
    sheetSynced: boolean;
    sheetNote: string;
  };
}

export type WizardStepKey =
  | 'welcome'
  | 'client'
  | 'bra-details'
  | 'bra-underbust'
  | 'bra-overbust'
  | 'panty-details'
  | 'panty-hip'
  | 'shapewear-details'
  | 'shapewear-hip'
  | 'swimwear-details'
  | 'swimwear-size'
  | 'activewear-details'
  | 'activewear-size'
  | 'cycling-details'
  | 'cycling-size'
  | 'review';

export interface WizardStepMeta {
  key: WizardStepKey;
  title: string;
  shortLabel: string;
  section?: string;
}
