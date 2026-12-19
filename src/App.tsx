import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Edit3,
  Home,
  Mail,
  Phone,
  Send,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import {
  ACTIVEWEAR_SIZE_OPTIONS,
  ACTIVEWEAR_TYPE_OPTIONS,
  BRA_PADDING_OPTIONS,
  BRA_TYPE_OPTIONS,
  BRA_WIRE_OPTIONS,
  BRAND_ASSETS,
  CYCLING_SIZE_OPTIONS,
  CYCLING_TYPE_OPTIONS,
  PANTY_HIP_OPTIONS,
  PANTY_RISE_OPTIONS,
  PANTY_TYPE_OPTIONS,
  PRODUCT_OPTIONS,
  SHAPEWEAR_HIP_OPTIONS,
  SHAPEWEAR_TYPE_OPTIONS,
  STORAGE_KEY_SCRIPT_URL,
  STORAGE_KEY_SUBMISSIONS,
  SWIMWEAR_SIZE_OPTIONS,
  SWIMWEAR_TYPE_OPTIONS,
  UNDERBUST_OPTIONS,
  formatISTTimestamp,
  getOverbustOptionsForBand,
} from './data/sizingData';
import type {
  ActivewearFormData,
  BraFormData,
  ClientInfo,
  ConsultationSubmission,
  CyclingFormData,
  PantyFormData,
  ProductCategory,
  ShapewearFormData,
  SwimwearFormData,
} from './types/consultation';
import {
  CATEGORY_RANGES,
  cmToInches,
  getBraSisterSizes,
  getRangeBoundsForList,
  inchesToCm,
  matchCyclingWaistCm,
  matchOverbustCm,
  matchRangeOptionCm,
  matchUnderbustCm,
  parseRangeBounds,
  type MeasurementUnit,
} from './utils/sizeCalculator';
import { buildConsultationPdf } from './utils/pdfGenerator';
import { DEFAULT_GOOGLE_SCRIPT_URL } from './utils/googleAppsScriptTemplate';
import { SoieLogo } from './components/SoieLogo';
import { CategoryGuideCard } from './components/CategoryGuideCard';
import { MultiSelectDropdown } from './components/MultiSelectDropdown';
import { SampleInterestModal } from './components/SampleInterestModal';
import { SuccessReceipt } from './components/SuccessReceipt';
import { SheetEmailSetupModal } from './components/SheetEmailSetupModal';
import { SizeChartsModal } from './components/SizeChartsModal';
import { WelcomeSplash } from './components/WelcomeSplash';

const ENV_GOOGLE_SCRIPT_URL = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim();

const PRODUCT_ORDER: ProductCategory[] = [
  'Bra',
  'Panty',
  'Shapewear',
  'Swimwear',
  'Activewear',
  'Cycling',
];

const INITIAL_CLIENT: ClientInfo = {
  fullName: '',
  contactNumber: '',
  email: '',
};

const INITIAL_BRA: BraFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  braTypes: [],
  padding: '',
  wire: '',
  preference: '',
  underbustRange: '',
  bandSize: null,
  overbustRange: '',
  cupSize: '',
  recommendedSize: '',
};

const INITIAL_PANTY: PantyFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  pantyTypes: [],
  rises: [],
  preference: '',
  hipRange: '',
  recommendedSize: '',
};

const INITIAL_SHAPEWEAR: ShapewearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  shapewearTypes: [],
  preference: '',
  hipRange: '',
  recommendedSize: '',
};

const INITIAL_SWIMWEAR: SwimwearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  swimwearTypes: [],
  preference: '',
  measurementRange: '',
  recommendedSize: '',
};

const INITIAL_ACTIVEWEAR: ActivewearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  activewearTypes: [],
  preference: '',
  measurementRange: '',
  recommendedSize: '',
};

const INITIAL_CYCLING: CyclingFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  cyclingTypes: [],
  preference: '',
  waistCm: '',
  measurementRange: '',
  recommendedSize: '',
};

const GUIDE_IMAGES_TO_PRELOAD = [
  BRAND_ASSETS.guideBraUnderbust,
  BRAND_ASSETS.guideBraOverbust,
  BRAND_ASSETS.guidePantyHip,
  BRAND_ASSETS.guideShapewearHip,
  BRAND_ASSETS.guideSwimwear,
  BRAND_ASSETS.guideActivewear,
  BRAND_ASSETS.guideCycling,
  BRAND_ASSETS.catBra3d,
  BRAND_ASSETS.catPanty3d,
  BRAND_ASSETS.catShapewear3d,
  BRAND_ASSETS.catSwimwear3d,
  BRAND_ASSETS.catActivewear3d,
  BRAND_ASSETS.catCycling3d,
  BRAND_ASSETS.clientStudioBanner,
];

export default function App() {
  const [appStep, setAppStep] = useState<
    'welcome' | 'client' | 'products' | 'details' | 'results'
  >('welcome');
  const [selectedProducts, setSelectedProducts] = useState<ProductCategory[]>([]);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Bra');
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const [braFocusZone, setBraFocusZone] = useState<'underbust' | 'overbust'>('underbust');

  // Continuous slider values (in cm) synchronized cleanly with SOIE chart brackets
  const [underbustCm, setUnderbustCm] = useState<number>(75);
  const [overbustCm, setOverbustCm] = useState<number>(90);
  const [pantyHipCm, setPantyHipCm] = useState<number>(93);
  const [shapewearHipCm, setShapewearHipCm] = useState<number>(93.5);
  const [swimwearCm, setSwimwearCm] = useState<number>(99);
  const [activewearCm, setActivewearCm] = useState<number>(97);
  const [cyclingWaistCm, setCyclingWaistCm] = useState<number>(71.12);
  const [cyclingCm, setCyclingCm] = useState<number>(93.5);

  const [client, setClient] = useState<ClientInfo>(INITIAL_CLIENT);
  const [bra, setBra] = useState<BraFormData>(INITIAL_BRA);
  const [panty, setPanty] = useState<PantyFormData>(INITIAL_PANTY);
  const [shapewear, setShapewear] = useState<ShapewearFormData>(INITIAL_SHAPEWEAR);
  const [swimwear, setSwimwear] = useState<SwimwearFormData>(INITIAL_SWIMWEAR);
  const [activewear, setActivewear] = useState<ActivewearFormData>(INITIAL_ACTIVEWEAR);
  const [cycling, setCycling] = useState<CyclingFormData>(INITIAL_CYCLING);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [chartsModalOpen, setChartsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ConsultationSubmission | null>(
    null
  );

  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [savedRecords, setSavedRecords] = useState<ConsultationSubmission[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SUBMISSIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [scriptUrl, setScriptUrl] = useState<string>(() => {
    return (
      localStorage.getItem(STORAGE_KEY_SCRIPT_URL) ||
      ENV_GOOGLE_SCRIPT_URL ||
      DEFAULT_GOOGLE_SCRIPT_URL ||
      ''
    );
  });

  const resultsRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    GUIDE_IMAGES_TO_PRELOAD.forEach((src) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = src;
    });
    const params = new URLSearchParams(window.location.search);
    if (params.get('setup') === '1') {
      setSetupModalOpen(true);
    }
  }, []);

  const overbustOptions = useMemo(
    () => getOverbustOptionsForBand(bra.bandSize),
    [bra.bandSize]
  );

  const overbustBounds = useMemo(
    () => getRangeBoundsForList(overbustOptions),
    [overbustOptions]
  );

  const braSisterSizes = useMemo(
    () => getBraSisterSizes(bra.bandSize, bra.cupSize),
    [bra.bandSize, bra.cupSize]
  );

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  // Category selection & inclusion handlers
  const handleSelectCategoryTab = (cat: ProductCategory) => {
    setActiveCategory(cat);
    if (!selectedProducts.includes(cat)) {
      setSelectedProducts((prev) =>
        PRODUCT_ORDER.filter((p) => prev.includes(p) || p === cat)
      );
    }
    setAppStep('details');
    scrollToTop();
  };

  const handleToggleProductInclude = (cat: ProductCategory) => {
    setErrors({});
    setSelectedProducts((prev) => {
      if (prev.includes(cat)) {
        const next = prev.filter((item) => item !== cat);
        if (activeCategory === cat && next.length > 0) {
          setActiveCategory(next[0]);
        }
        return next;
      }
      return PRODUCT_ORDER.filter((p) => prev.includes(p) || p === cat);
    });
  };

  const selectAllProducts = () => {
    setErrors({});
    setSelectedProducts((prev) =>
      prev.length === PRODUCT_ORDER.length ? [] : [...PRODUCT_ORDER]
    );
  };

  // Bra measurement handlers (slider + direct range tap; never auto-selects the other zone)
  const applyUnderbustCm = (cmVal: number) => {
    clearError('braUnderbust');
    setBraFocusZone('underbust');
    setUnderbustCm(cmVal);

    const matchedBand = matchUnderbustCm(cmVal);
    setBra((prev) => {
      if (!prev.cupSize) {
        return {
          ...prev,
          underbustRange: matchedBand.range,
          bandSize: matchedBand.band,
          overbustRange: '',
          cupSize: '',
          recommendedSize: '',
        };
      }
      const newOverbustList = getOverbustOptionsForBand(matchedBand.band);
      const matchingCup =
        newOverbustList.find((o) => o.cup === prev.cupSize) || newOverbustList[0];
      setOverbustCm(parseRangeBounds(matchingCup.range).mid);
      return {
        ...prev,
        underbustRange: matchedBand.range,
        bandSize: matchedBand.band,
        overbustRange: matchingCup.range,
        cupSize: matchingCup.cup,
        recommendedSize: `${matchedBand.band}${matchingCup.cup}`,
      };
    });
  };

  const handleTapUnderbustRange = (range: string, band: number) => {
    clearError('braUnderbust');
    setBraFocusZone('underbust');
    setUnderbustCm(parseRangeBounds(range).mid);

    setBra((prev) => {
      if (!prev.cupSize) {
        return {
          ...prev,
          underbustRange: range,
          bandSize: band,
          overbustRange: '',
          cupSize: '',
          recommendedSize: '',
        };
      }
      const newOverbustList = getOverbustOptionsForBand(band);
      const matchingCup =
        newOverbustList.find((o) => o.cup === prev.cupSize) || newOverbustList[0];
      setOverbustCm(parseRangeBounds(matchingCup.range).mid);
      return {
        ...prev,
        underbustRange: range,
        bandSize: band,
        overbustRange: matchingCup.range,
        cupSize: matchingCup.cup,
        recommendedSize: `${band}${matchingCup.cup}`,
      };
    });
  };

  const applyOverbustCm = (cmVal: number) => {
    clearError('braOverbust');
    setBraFocusZone('overbust');
    setOverbustCm(cmVal);

    setBra((prev) => {
      const lookupBand = prev.bandSize ?? 34;
      const matchedCup = matchOverbustCm(cmVal, lookupBand);
      return {
        ...prev,
        overbustRange: matchedCup.range,
        cupSize: matchedCup.cup,
        recommendedSize: prev.bandSize ? `${prev.bandSize}${matchedCup.cup}` : '',
      };
    });
  };

  const handleTapOverbustRange = (range: string, cup: string) => {
    clearError('braOverbust');
    setBraFocusZone('overbust');
    setOverbustCm(parseRangeBounds(range).mid);

    setBra((prev) => ({
      ...prev,
      overbustRange: range,
      cupSize: cup,
      recommendedSize: prev.bandSize ? `${prev.bandSize}${cup}` : '',
    }));
  };

  // Hip / Body measurement handlers for Panty, Shapewear, Swimwear, Activewear, Cycling
  const applyPantyHipCm = (cmVal: number) => {
    clearError('pantyHip');
    setPantyHipCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, PANTY_HIP_OPTIONS);
    setPanty((prev) => ({
      ...prev,
      hipRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const applyShapewearHipCm = (cmVal: number) => {
    clearError('shapewearHip');
    setShapewearHipCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, SHAPEWEAR_HIP_OPTIONS);
    setShapewear((prev) => ({
      ...prev,
      hipRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const applySwimwearCm = (cmVal: number) => {
    clearError('swimSize');
    setSwimwearCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, SWIMWEAR_SIZE_OPTIONS);
    setSwimwear((prev) => ({
      ...prev,
      measurementRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const applyActivewearCm = (cmVal: number) => {
    clearError('activeSize');
    setActivewearCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, ACTIVEWEAR_SIZE_OPTIONS);
    setActivewear((prev) => ({
      ...prev,
      measurementRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const applyCyclingWaistCm = (cmVal: number) => {
    clearError('cycSize');
    setCyclingWaistCm(cmVal);
    const matched = matchCyclingWaistCm(cmVal);
    setCyclingCm(parseRangeBounds(matched.range).mid);
    setCycling((prev) => ({
      ...prev,
      waistCm: matched.waistCm,
      measurementRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const applyCyclingCm = (cmVal: number) => {
    clearError('cycSize');
    setCyclingCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, CYCLING_SIZE_OPTIONS);
    setCyclingWaistCm(Number(matched.waistCm));
    setCycling((prev) => ({
      ...prev,
      waistCm: matched.waistCm,
      measurementRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const validateCategory = (cat: ProductCategory): Record<string, string> => {
    const e: Record<string, string> = {};

    if (cat === 'Bra') {
      if (!bra.currentSize.trim()) {
        e.braCurrentSize = 'Current Bra Size is required.';
      }
      if (!bra.brandsUsed.trim()) {
        e.braBrands = 'Brands You Use is required.';
      }
      if (!bra.underbustRange || !bra.bandSize) {
        e.braUnderbust = 'Please select your Underbust (cm) measurement.';
      }
      if (!bra.overbustRange || !bra.cupSize) {
        e.braOverbust = 'Please select your Overbust (cm) measurement.';
      }
    } else if (cat === 'Panty') {
      if (!panty.currentSize.trim()) {
        e.pantyCurrentSize = 'Current Panty Size is required.';
      }
      if (!panty.brandsUsed.trim()) {
        e.pantyBrands = 'Brands You Use is required.';
      }
      if (panty.pantyTypes.length === 0) {
        e.pantyTypes = 'Select at least one Panty Type.';
      }
      if (panty.rises.length === 0) {
        e.pantyRises = 'Select at least one Rise option.';
      }
      if (!panty.hipRange || !panty.recommendedSize) {
        e.pantyHip = 'Please select your To Fit Hip (Cm) measurement.';
      }
    } else if (cat === 'Shapewear') {
      if (!shapewear.currentSize.trim()) {
        e.shapewearCurrentSize = 'Current Shapewear Size is required.';
      }
      if (!shapewear.brandsUsed.trim()) {
        e.shapewearBrands = 'Brands You Use is required.';
      }
      if (shapewear.shapewearTypes.length === 0) {
        e.shapewearTypes = 'Select at least one Shapewear Type.';
      }
      if (!shapewear.hipRange || !shapewear.recommendedSize) {
        e.shapewearHip = 'Please select your To Fit Hip (cm) measurement.';
      }
    } else if (cat === 'Swimwear') {
      if (!swimwear.currentSize.trim()) {
        e.swimCurrentSize = 'Current Swimwear Size is required.';
      }
      if (!swimwear.brandsUsed.trim()) {
        e.swimBrands = 'Brands You Use is required.';
      }
      if (swimwear.swimwearTypes.length === 0) {
        e.swimTypes = 'Select at least one Swimwear Type.';
      }
      if (!swimwear.measurementRange || !swimwear.recommendedSize) {
        e.swimSize = 'Please select your Swimwear measurement range.';
      }
    } else if (cat === 'Activewear') {
      if (!activewear.currentSize.trim()) {
        e.activeCurrentSize = 'Current Activewear Size is required.';
      }
      if (!activewear.brandsUsed.trim()) {
        e.activeBrands = 'Brands You Use is required.';
      }
      if (activewear.activewearTypes.length === 0) {
        e.activeTypes = 'Select at least one Activewear Type.';
      }
      if (!activewear.measurementRange || !activewear.recommendedSize) {
        e.activeSize = 'Please select your Activewear measurement range.';
      }
    } else if (cat === 'Cycling') {
      if (!cycling.brandsUsed.trim()) {
        e.cycBrands = 'Brands You Use is required.';
      }
      if (cycling.cyclingTypes.length === 0) {
        e.cycTypes = 'Select at least one Cycling Apparel Type.';
      }
      if (!cycling.measurementRange || !cycling.recommendedSize) {
        e.cycSize = 'Please select your Cycling measurement range.';
      }
    }

    return e;
  };

  const validateAllBeforeSubmit = (): {
    valid: boolean;
    errors: Record<string, string>;
    firstErrorCategory: ProductCategory | 'client' | null;
  } => {
    const e: Record<string, string> = {};
    let firstErrorCategory: ProductCategory | 'client' | null = null;

    const markCat = (cat: ProductCategory | 'client') => {
      if (!firstErrorCategory) firstErrorCategory = cat;
    };

    for (const cat of selectedProducts) {
      const catErrors = validateCategory(cat);
      if (Object.keys(catErrors).length > 0) {
        Object.assign(e, catErrors);
        markCat(cat);
      }
    }

    const clientErrors = validateClientInfo();
    if (Object.keys(clientErrors).length > 0) {
      Object.assign(e, clientErrors);
      markCat('client');
    }

    return {
      valid: Object.keys(e).length === 0,
      errors: e,
      firstErrorCategory,
    };
  };

  const validateClientInfo = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!client.fullName.trim()) {
      e.fullName = 'Full Name is required.';
    }
    if (!client.contactNumber.trim()) {
      e.contactNumber = 'Contact Number is required.';
    } else if (client.contactNumber.replace(/\D/g, '').length < 7) {
      e.contactNumber = 'Please enter a valid contact number.';
    }
    if (!client.email.trim()) {
      e.email = 'Email ID is required.';
    } else if (
      !client.email.includes('@') ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email.trim())
    ) {
      e.email = 'Please enter a valid Email ID containing @.';
    }
    return e;
  };

  const handleContinueFromClient = () => {
    const clientErrors = validateClientInfo();
    if (Object.keys(clientErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...clientErrors }));
      return;
    }
    setErrors({});
    setAppStep('products');
    scrollToTop();
  };

  const handleContinueFromProducts = () => {
    if (selectedProducts.length === 0) {
      setErrors({ products: 'Please select at least one product to continue.' });
      return;
    }
    setErrors({});
    const first = selectedProducts[0];
    setActiveCategory(first);
    setAppStep('details');
    scrollToTop();
  };

  const activeSelectedIndex = selectedProducts.indexOf(activeCategory);
  const prevSelectedProduct =
    activeSelectedIndex > 0 ? selectedProducts[activeSelectedIndex - 1] : null;
  const nextSelectedProduct =
    activeSelectedIndex >= 0 && activeSelectedIndex < selectedProducts.length - 1
      ? selectedProducts[activeSelectedIndex + 1]
      : null;

  const handleBackNavigation = () => {
    setErrors({});
    if (submittedRecord) {
      setSubmittedRecord(null);
      setAppStep('results');
      scrollToTop();
      return;
    }
    if (appStep === 'client') {
      setAppStep('welcome');
    } else if (appStep === 'products') {
      setAppStep('client');
    } else if (appStep === 'details') {
      if (prevSelectedProduct) {
        setActiveCategory(prevSelectedProduct);
      } else {
        setAppStep('products');
      }
    } else if (appStep === 'results') {
      const last = selectedProducts[selectedProducts.length - 1] || 'Bra';
      setActiveCategory(last);
      setAppStep('details');
    }
    scrollToTop();
  };

  const handleNextOrCalculateClick = () => {
    const currentErrors = validateCategory(activeCategory);
    if (Object.keys(currentErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...currentErrors }));
      scrollToTop();
      return;
    }

    if (nextSelectedProduct) {
      setErrors({});
      setActiveCategory(nextSelectedProduct);
      scrollToTop();
      return;
    }

    for (const cat of selectedProducts) {
      const catErrors = validateCategory(cat);
      if (Object.keys(catErrors).length > 0) {
        setErrors(catErrors);
        setActiveCategory(cat);
        scrollToTop();
        return;
      }
    }

    setErrors({});
    setAppStep('results');
    scrollToTop();
  };

  const handleOpenSampleModal = () => {
    const check = validateAllBeforeSubmit();
    if (!check.valid) {
      setErrors(check.errors);
      if (check.firstErrorCategory && check.firstErrorCategory !== 'client') {
        setActiveCategory(check.firstErrorCategory);
        setAppStep('details');
        scrollToTop();
      } else if (check.firstErrorCategory === 'client') {
        setAppStep('client');
        scrollToTop();
      }
      return;
    }
    setErrors({});
    setSampleModalOpen(true);
  };

  const handleFinalSave = async (sampleInterests: string[]) => {
    setIsSubmitting(true);
    const now = new Date();
    const id = `SOIE-${now.getFullYear().toString().slice(-2)}${String(
      now.getMonth() + 1
    ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const submission: ConsultationSubmission = {
      id,
      timestampIST: formatISTTimestamp(now),
      isoTimestamp: now.toISOString(),
      selectedProducts,
      client: {
        fullName: client.fullName.trim(),
        contactNumber: client.contactNumber.trim(),
        email: client.email.trim(),
      },
      bra: selectedProducts.includes('Bra') ? bra : null,
      panty: selectedProducts.includes('Panty') ? panty : null,
      shapewear: selectedProducts.includes('Shapewear') ? shapewear : null,
      swimwear: selectedProducts.includes('Swimwear') ? swimwear : null,
      activewear: selectedProducts.includes('Activewear') ? activewear : null,
      cycling: selectedProducts.includes('Cycling') ? cycling : null,
      sampleInterests,
    };

    const { base64: pdfBase64, filename: pdfFilename } = buildConsultationPdf(submission);

    try {
      const updated = [submission, ...savedRecords].slice(0, 100);
      setSavedRecords(updated);
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(updated));
    } catch {
      // ignore quota errors
    }

    const activeScriptUrl = (
      scriptUrl ||
      ENV_GOOGLE_SCRIPT_URL ||
      DEFAULT_GOOGLE_SCRIPT_URL
    ).trim();
    let resolvedServer: {
      ok?: boolean;
      emailSent?: boolean;
      emailNote?: string;
      sheetSynced?: boolean;
      sheetNote?: string;
    } | null = null;

    try {
      const serverRes = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission,
          scriptUrl: activeScriptUrl,
          pdfBase64,
          pdfFilename,
        }),
      });
      const contentType = serverRes.headers.get('content-type') || '';
      if (serverRes.ok && contentType.includes('application/json')) {
        const parsed = await serverRes.json();
        if (parsed && typeof parsed === 'object' && 'ok' in parsed) {
          resolvedServer = parsed;
        }
      }
    } catch {
      resolvedServer = null;
    }

    // Direct browser-to-Apps-Script fallback (used automatically on Netlify / static hosts)
    if (!resolvedServer && activeScriptUrl) {
      try {
        await fetch(activeScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            ...submission,
            pdfBase64,
            pdfFilename,
          }),
        });
        resolvedServer = {
          emailSent: true,
          emailNote: `Dispatched to Apps Script for ${submission.client.email}`,
          sheetSynced: true,
          sheetNote: 'Dispatched to Google Sheet webhook.',
        };
      } catch {
        resolvedServer = null;
      }
    }

    submission.deliveryStatus = {
      pdfGenerated: true,
      emailSent: Boolean(resolvedServer?.emailSent),
      emailNote:
        resolvedServer?.emailNote ||
        `Thank-you email not sent — paste your Apps Script URL in Sheet & Email Setup.`,
      sheetSynced: Boolean(resolvedServer?.sheetSynced),
      sheetNote:
        resolvedServer?.sheetNote ||
        'Saved locally only — paste your Google Apps Script URL in Sheet & Email Setup.',
    };

    if (!submission.deliveryStatus.sheetSynced) {
      console.warn('SOIE Google Sheet sync notice:', submission.deliveryStatus.sheetNote);
    }

    setIsSubmitting(false);
    setSampleModalOpen(false);
    setSubmittedRecord(submission);
    scrollToTop();

    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#efa4a9', '#676765', '#F6F2F0', '#d48288'],
      });
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setSelectedProducts([]);
    setActiveCategory('Bra');
    setUnderbustCm(75);
    setOverbustCm(90);
    setPantyHipCm(93);
    setShapewearHipCm(93.5);
    setSwimwearCm(99);
    setActivewearCm(97);
    setCyclingWaistCm(71.12);
    setCyclingCm(93.5);
    setClient(INITIAL_CLIENT);
    setBra(INITIAL_BRA);
    setPanty(INITIAL_PANTY);
    setShapewear(INITIAL_SHAPEWEAR);
    setSwimwear(INITIAL_SWIMWEAR);
    setActivewear(INITIAL_ACTIVEWEAR);
    setCycling(INITIAL_CYCLING);
    setErrors({});
    setSubmittedRecord(null);
    setAppStep('client');
    scrollToTop();
  };

  const handleSaveScriptUrl = (url: string) => {
    setScriptUrl(url);
    localStorage.setItem(STORAGE_KEY_SCRIPT_URL, url);
  };

  const activeSizesMap: Partial<Record<ProductCategory, string>> = {
    Bra: bra.recommendedSize || undefined,
    Panty: panty.recommendedSize || undefined,
    Shapewear: shapewear.recommendedSize || undefined,
    Swimwear: swimwear.recommendedSize || undefined,
    Activewear: activewear.recommendedSize || undefined,
    Cycling: cycling.recommendedSize || undefined,
  };

  const summaryBannerText = useMemo(() => {
    const parts = selectedProducts
      .map((cat) => {
        const size = activeSizesMap[cat];
        return size ? `${cat}: ${size}` : null;
      })
      .filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : 'Select measurements to view your SOIE sizes';
  }, [selectedProducts, bra.recommendedSize, panty.recommendedSize, shapewear.recommendedSize, swimwear.recommendedSize, activewear.recommendedSize, cycling.recommendedSize]);

  const activeCatMissingFields = (cat: ProductCategory): boolean => {
    if (cat === 'Bra') {
      return (
        !bra.currentSize.trim() ||
        !bra.brandsUsed.trim() ||
        !bra.underbustRange ||
        !bra.bandSize ||
        !bra.overbustRange ||
        !bra.cupSize
      );
    }
    if (cat === 'Panty') {
      return (
        !panty.currentSize.trim() ||
        !panty.brandsUsed.trim() ||
        panty.pantyTypes.length === 0 ||
        panty.rises.length === 0 ||
        !panty.hipRange ||
        !panty.recommendedSize
      );
    }
    if (cat === 'Shapewear') {
      return (
        !shapewear.currentSize.trim() ||
        !shapewear.brandsUsed.trim() ||
        shapewear.shapewearTypes.length === 0 ||
        !shapewear.hipRange ||
        !shapewear.recommendedSize
      );
    }
    if (cat === 'Swimwear') {
      return (
        !swimwear.currentSize.trim() ||
        !swimwear.brandsUsed.trim() ||
        swimwear.swimwearTypes.length === 0 ||
        !swimwear.measurementRange ||
        !swimwear.recommendedSize
      );
    }
    if (cat === 'Activewear') {
      return (
        !activewear.currentSize.trim() ||
        !activewear.brandsUsed.trim() ||
        activewear.activewearTypes.length === 0 ||
        !activewear.measurementRange ||
        !activewear.recommendedSize
      );
    }
    if (cat === 'Cycling') {
      return (
        !cycling.brandsUsed.trim() ||
        cycling.cyclingTypes.length === 0 ||
        !cycling.measurementRange ||
        !cycling.recommendedSize
      );
    }
    return false;
  };

  const renderSliderControl = ({
    id,
    label,
    cmValue,
    minCm,
    maxCm,
    onChangeCm,
    onFocusZone,
    isSelected = true,
  }: {
    id: string;
    label: string;
    cmValue: number;
    minCm: number;
    maxCm: number;
    onChangeCm: (nextCm: number) => void;
    onFocusZone?: () => void;
    isSelected?: boolean;
  }) => {
    const displayMin = unit === 'in' ? cmToInches(minCm) : minCm;
    const displayMax = unit === 'in' ? cmToInches(maxCm) : maxCm;
    const displayVal = unit === 'in' ? cmToInches(cmValue) : Math.round(cmValue * 10) / 10;
    const step = unit === 'in' ? 0.2 : 0.5;

    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor={id}
            className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#575755]"
          >
            {label}
          </label>
          <div className="flex items-center rounded-xl border border-stone-200/90 bg-[#FBF9F8] focus-within:bg-white focus-within:border-[#efa4a9] focus-within:ring-2 focus-within:ring-[#efa4a9]/20 overflow-hidden transition-all">
            <input
              type="number"
              aria-label={`${label} numeric value in ${unit}`}
              min={displayMin}
              max={displayMax}
              step={step}
              value={isSelected ? displayVal : ''}
              placeholder="—"
              onFocus={onFocusZone}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isFinite(parsed)) return;
                const clampedDisplay = Math.min(Math.max(parsed, displayMin), displayMax);
                const nextCm = unit === 'in' ? inchesToCm(clampedDisplay) : clampedDisplay;
                onChangeCm(nextCm);
              }}
              className="w-16 px-2.5 py-1.5 text-right text-sm font-bold tabular-nums text-[#2F2F2E] placeholder:text-stone-400 bg-transparent focus:outline-none"
            />
            <span className="px-2.5 py-1.5 bg-[#F6F2F0] text-[11px] font-semibold text-[#676765] border-l border-stone-200/80">
              {unit}
            </span>
          </div>
        </div>

        <input
          id={id}
          type="range"
          min={minCm}
          max={maxCm}
          step={0.5}
          value={isSelected ? Math.min(Math.max(cmValue, minCm), maxCm) : minCm}
          onFocus={onFocusZone}
          onChange={(e) => onChangeCm(Number(e.target.value))}
          className={`w-full soie-slider bg-stone-200/90 transition-opacity ${
            isSelected ? 'opacity-100' : 'opacity-65'
          }`}
        />

        <div className="flex justify-between text-[11px] font-medium text-[#676765] tabular-nums">
          <span>
            {displayMin} {unit}
          </span>
          <span>
            {displayMax} {unit}
          </span>
        </div>
      </div>
    );
  };

  const renderHeader = () => (
    <header className="shrink-0 z-40 bg-[#efa4a9] text-white shadow-sm">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col items-center justify-center text-center">
        <SoieLogo variant="header" className="h-8 sm:h-9 mx-auto" />
        <span className="mt-0.5 text-xs sm:text-sm font-bold tracking-wide text-white whitespace-nowrap">
          Fit &amp; Size Calculator
        </span>
      </div>
    </header>
  );

  const renderBackLink = (showHome = false) => (
    <div className="mb-3 sm:mb-4 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={handleBackNavigation}
        aria-label="Go back"
        className="group inline-flex items-center gap-1.5 py-1 pr-3 text-xs sm:text-sm font-semibold text-[#676765] hover:text-[#2F2F2E] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
        <span>Back</span>
      </button>
      {showHome && (
        <button
          type="button"
          onClick={() => {
            setErrors({});
            setAppStep('products');
            scrollToTop();
          }}
          aria-label="Go to Home (Products Included in this Consultation)"
          className="group inline-flex items-center gap-1.5 py-1 pl-3 text-xs sm:text-sm font-semibold text-[#676765] hover:text-[#2F2F2E] transition-colors"
        >
          <Home className="w-4 h-4 transition-transform duration-150 group-hover:scale-105" />
          <span>Home</span>
        </button>
      )}
    </div>
  );

  const renderFooter = () => (
    <footer className="w-full max-w-6xl mx-auto px-4 py-3 border-t border-stone-200/70 text-center space-y-0.5 text-xs text-[#676765]">
      <div className="font-semibold tracking-[0.2em] text-[#2F2F2E]">SOIE</div>
      <div>Official Intimate Wear Fit &amp; Size Consultation</div>
      <div>© {new Date().getFullYear()} SOIE · All rights reserved</div>
    </footer>
  );

  // PAGE 1: WELCOME SPLASH
  if (appStep === 'welcome') {
    return (
      <WelcomeSplash
        onGetStarted={() => {
          setAppStep('client');
          scrollToTop();
        }}
      />
    );
  }

  // PAGE 2: CLIENT INFORMATION (FULL-SIZE MODERN SPLIT CONSULTATION STUDIO)
  if (appStep === 'client') {
    return (
      <div className="h-dvh overflow-hidden bg-[#F6F2F0] flex flex-col">
        {renderHeader()}

        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between"
        >
          <main className="flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-6 flex flex-col justify-center">
            {renderBackLink()}
            <section className="w-full bg-white rounded-3xl border border-stone-200/80 shadow-[0_8px_36px_-14px_rgba(47,47,46,0.12)] overflow-hidden">
              {/* Top Full-Width HD Group Studio Header Image */}
              <div className="relative w-full h-56 sm:h-72 md:h-80 lg:h-[360px] overflow-hidden bg-[#F5F4F2]">
                <img
                  src={BRAND_ASSETS.clientStudioBanner}
                  alt="SOIE Fit Studio collection"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_12%]"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center pb-4 sm:pb-5 px-4 text-center">
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[0.1em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                    SOIE Fit Studio
                  </h2>
                </div>
              </div>

              {/* Full-Width Client Information Form */}
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="w-full space-y-6">
                  <div className="pb-3.5 border-b border-stone-200/80">
                    <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2F2F2E] leading-tight">
                      Client Information
                    </h1>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="client-name"
                        className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#575755] mb-2"
                      >
                        Full Name <span className="text-[#d45d66]">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-stone-400 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          id="client-name"
                          type="text"
                          value={client.fullName}
                          onChange={(e) => {
                            clearError('fullName');
                            setClient((prev) => ({ ...prev, fullName: e.target.value }));
                          }}
                          placeholder="e.g. Priya Sharma"
                          className={`w-full min-h-[50px] pl-11 pr-4 py-3 rounded-xl border text-sm text-[#2F2F2E] placeholder:text-stone-400 transition-all focus:outline-none focus:ring-2 focus:ring-[#efa4a9]/25 focus:bg-white ${
                            errors.fullName
                              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-400'
                              : 'border-stone-200/90 bg-[#FBF9F8] hover:border-stone-300 focus:border-[#efa4a9]'
                          }`}
                        />
                      </div>
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="client-contact"
                          className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#575755] mb-2"
                        >
                          Contact Number <span className="text-[#d45d66]">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-stone-400 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            id="client-contact"
                            type="tel"
                            value={client.contactNumber}
                            onChange={(e) => {
                              clearError('contactNumber');
                              setClient((prev) => ({ ...prev, contactNumber: e.target.value }));
                            }}
                            placeholder="e.g. 9876543210"
                            className={`w-full min-h-[50px] pl-11 pr-4 py-3 rounded-xl border text-sm text-[#2F2F2E] placeholder:text-stone-400 font-sans-clean tabular-nums transition-all focus:outline-none focus:ring-2 focus:ring-[#efa4a9]/25 focus:bg-white ${
                              errors.contactNumber
                                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-400'
                                : 'border-stone-200/90 bg-[#FBF9F8] hover:border-stone-300 focus:border-[#efa4a9]'
                            }`}
                          />
                        </div>
                        {errors.contactNumber && (
                          <p className="mt-1.5 text-xs text-rose-600">{errors.contactNumber}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="client-email"
                          className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#575755] mb-2"
                        >
                          Email ID <span className="text-[#d45d66]">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-stone-400 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            id="client-email"
                            type="email"
                            value={client.email}
                            onChange={(e) => {
                              clearError('email');
                              setClient((prev) => ({ ...prev, email: e.target.value }));
                            }}
                            placeholder="e.g. priya@example.com"
                            className={`w-full min-h-[50px] pl-11 pr-4 py-3 rounded-xl border text-sm text-[#2F2F2E] placeholder:text-stone-400 transition-all focus:outline-none focus:ring-2 focus:ring-[#efa4a9]/25 focus:bg-white ${
                              errors.email
                                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-400'
                                : 'border-stone-200/90 bg-[#FBF9F8] hover:border-stone-300 focus:border-[#efa4a9]'
                            }`}
                          />
                        </div>
                        {errors.email && (
                          <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleContinueFromClient}
                      className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </main>

          {renderFooter()}
        </div>

        <SheetEmailSetupModal
          isOpen={setupModalOpen}
          scriptUrl={scriptUrl}
          onSaveScriptUrl={handleSaveScriptUrl}
          onClose={() => setSetupModalOpen(false)}
        />
      </div>
    );
  }

  // PAGE 3: PRODUCTS INCLUDED IN THIS CONSULTATION (FULL-PAGE 2x3 BLOCK GRID)
  if (appStep === 'products') {
    return (
      <div className="h-dvh overflow-hidden bg-[#F6F2F0] flex flex-col">
        {renderHeader()}

        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between"
        >
          <main className="flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-4 pb-6">
            {renderBackLink()}
            <section className="bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_24px_-8px_rgba(47,47,46,0.08)] p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F2F2E]">
                  Products Included in this Consultation
                </h1>
                <button
                  type="button"
                  onClick={selectAllProducts}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-stone-300 bg-[#F6F2F0]/70 hover:bg-[#F6F2F0] text-xs font-semibold text-[#676765] whitespace-nowrap transition-colors"
                >
                  {selectedProducts.length === PRODUCT_ORDER.length ? 'Clear All' : 'Select All (6)'}
                </button>
              </div>

              {/* 2-2 BLOCK GRID (2 COLUMNS x 3 ROWS = 6 PRODUCTS WITH REALISTIC STUDIO PHOTOS) */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                {PRODUCT_OPTIONS.map((opt) => {
                  const isIncluded = selectedProducts.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isIncluded}
                      onClick={() => handleToggleProductInclude(opt.id)}
                      className={`group relative rounded-2xl border overflow-hidden flex flex-col text-left transition-all duration-200 select-none ${
                        isIncluded
                          ? 'bg-white border-[#efa4a9] ring-2 ring-[#efa4a9]/40 shadow-[0_6px_22px_-8px_rgba(239,164,169,0.55)]'
                          : 'bg-white border-stone-200/90 hover:border-stone-300 hover:-translate-y-0.5 shadow-xs'
                      }`}
                    >
                      <span
                        className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 w-6 h-6 rounded-full flex items-center justify-center border transition-all shadow-xs ${
                          isIncluded
                            ? 'bg-[#efa4a9] border-[#e59298] text-white'
                            : 'bg-white/90 backdrop-blur-sm border-stone-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>

                      <div className="w-full aspect-square bg-[#FAF7F5] overflow-hidden">
                        <img
                          src={opt.image}
                          alt={`${opt.label} studio photograph`}
                          loading="eager"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                        />
                      </div>

                      <div
                        className={`px-3.5 py-2.5 sm:px-4 sm:py-3 border-t transition-colors ${
                          isIncluded
                            ? 'bg-[#efa4a9]/10 border-[#efa4a9]/30'
                            : 'bg-white border-stone-100'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-bold tracking-tight text-[#2F2F2E]">
                          {opt.label}
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#676765] truncate mt-0.5">
                          {opt.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 space-y-2">
                {errors.products && (
                  <p className="text-xs font-medium text-rose-600 text-center">{errors.products}</p>
                )}
                <button
                  type="button"
                  onClick={handleContinueFromProducts}
                  className={`w-full min-h-[50px] px-6 py-3 rounded-xl border text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs ${
                    selectedProducts.length > 0
                      ? 'bg-[#efa4a9] hover:bg-[#e79298] border-[#e59298]'
                      : 'bg-stone-300 hover:bg-stone-400 border-stone-300'
                  }`}
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </main>

          {renderFooter()}
        </div>

        <SheetEmailSetupModal
          isOpen={setupModalOpen}
          scriptUrl={scriptUrl}
          onSaveScriptUrl={handleSaveScriptUrl}
          onClose={() => setSetupModalOpen(false)}
        />
      </div>
    );
  }

  // PAGE 4 (DETAILS & MEASUREMENTS) & PAGE 5 (FINAL RESULTS / RECEIPT)
  return (
    <div className="h-dvh overflow-hidden bg-[#F6F2F0] flex flex-col">
      {renderHeader()}

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between"
      >
        <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-4 pb-6">
          {!submittedRecord && renderBackLink(appStep === 'results')}
          {submittedRecord ? (
            <div className="max-w-4xl mx-auto">
              <SuccessReceipt
                submission={submittedRecord}
                onReset={handleReset}
                onOpenSetup={() => setSetupModalOpen(true)}
              />
            </div>
          ) : appStep === 'details' ? (() => {
            const activeProdMeta = PRODUCT_OPTIONS.find((p) => p.id === activeCategory);
            const inputClass = (hasErr?: boolean) =>
              `w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border text-sm text-[#2F2F2E] placeholder:text-stone-400 transition-all focus:outline-none focus:ring-2 focus:ring-[#efa4a9]/25 focus:bg-white ${
                hasErr
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-400'
                  : 'border-stone-200/90 bg-[#FBF9F8] hover:border-stone-300 focus:border-[#efa4a9]'
              }`;
            const labelClass =
              'block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#575755] mb-1.5';

            let activeSummaryRange = '';
            let activeSummaryStyle = '';
            if (activeCategory === 'Bra') {
              const ubText = bra.underbustRange ? `UB ${bra.underbustRange} cm` : '';
              const obText = bra.overbustRange ? `OB ${bra.overbustRange} cm` : '';
              activeSummaryRange = [ubText, obText].filter(Boolean).join(' · ');
              activeSummaryStyle = bra.braTypes.length > 0 ? bra.braTypes.join(', ') : '';
            } else if (activeCategory === 'Panty') {
              activeSummaryRange = panty.hipRange ? `Hip ${panty.hipRange} cm` : '';
              activeSummaryStyle = panty.pantyTypes.length > 0 ? panty.pantyTypes.join(', ') : '';
            } else if (activeCategory === 'Shapewear') {
              activeSummaryRange = shapewear.hipRange ? `Hip ${shapewear.hipRange} cm` : '';
              activeSummaryStyle =
                shapewear.shapewearTypes.length > 0 ? shapewear.shapewearTypes.join(', ') : '';
            } else if (activeCategory === 'Swimwear') {
              activeSummaryRange = swimwear.measurementRange
                ? `${swimwear.measurementRange} cm`
                : '';
              activeSummaryStyle =
                swimwear.swimwearTypes.length > 0 ? swimwear.swimwearTypes.join(', ') : '';
            } else if (activeCategory === 'Activewear') {
              activeSummaryRange = activewear.measurementRange
                ? `${activewear.measurementRange} cm`
                : '';
              activeSummaryStyle =
                activewear.activewearTypes.length > 0 ? activewear.activewearTypes.join(', ') : '';
            } else if (activeCategory === 'Cycling') {
              activeSummaryRange = cycling.measurementRange
                ? `${cycling.waistCm ? `Waist ${cycling.waistCm} cm · ` : ''}Fit Hip ${cycling.measurementRange} cm`
                : '';
              activeSummaryStyle =
                cycling.cyclingTypes.length > 0 ? cycling.cyclingTypes.join(', ') : '';
            }

            return (
              <div className="space-y-5">
                {/* MODERN HORIZONTAL PRODUCT PROGRESS BAR */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/80">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                    {selectedProducts.map((cat, idx) => {
                      const isActive = activeCategory === cat;
                      const isDone = !activeCatMissingFields(cat) && idx < activeSelectedIndex;
                      const opt = PRODUCT_OPTIONS.find((p) => p.id === cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setErrors({});
                            setActiveCategory(cat);
                            scrollToTop();
                          }}
                          className={`group inline-flex items-center gap-2 pr-3 pl-1 py-1 rounded-full border text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-[#2F2F2E] border-[#2F2F2E] text-white shadow-sm'
                              : isDone
                                ? 'bg-white border-[#efa4a9]/60 text-[#2F2F2E] hover:border-[#efa4a9]'
                                : 'bg-white/80 border-stone-200/90 text-[#676765] hover:border-[#efa4a9] hover:text-[#2F2F2E]'
                          }`}
                        >
                          {opt && (
                            <span className="relative w-6 h-6 rounded-full overflow-hidden bg-[#FAF7F5] shrink-0">
                              <img
                                src={opt.image}
                                alt={cat}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              {isDone && (
                                <span className="absolute inset-0 bg-[#efa4a9]/85 text-white flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                                </span>
                              )}
                            </span>
                          )}
                          <span>
                            {idx + 1}. {cat}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppStep('products');
                      scrollToTop();
                    }}
                    className="text-xs font-semibold text-[#676765] hover:text-[#2F2F2E] underline underline-offset-4 whitespace-nowrap transition-colors"
                  >
                    Change Products
                  </button>
                </div>

                {/* 2-COLUMN MODERN BOUTIQUE FIT STUDIO */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                  {/* LEFT COLUMN: STYLE PREFERENCES + MEASUREMENTS */}
                  <section className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_20px_-6px_rgba(47,47,46,0.06)] overflow-hidden">
                    {/* Editorial Category Header Band */}
                    <div className="px-5 sm:px-7 py-5 border-b border-stone-100 bg-gradient-to-r from-[#FAF7F5] via-white to-white flex items-center gap-4">
                      {activeProdMeta && (
                        <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl overflow-hidden bg-[#FAF7F5] border border-stone-200/70 shrink-0 shadow-xs">
                          <img
                            src={activeProdMeta.image}
                            alt={`${activeCategory} studio photograph`}
                            loading="eager"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h1 className="font-editorial text-2xl sm:text-[32px] font-semibold text-[#2F2F2E] leading-tight">
                          {activeCategory} Details &amp; Style Preferences
                        </h1>
                        {activeProdMeta && (
                          <p className="text-xs text-[#676765] mt-0.5">{activeProdMeta.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="p-5 sm:p-7 space-y-8">
                      {/* 01. DETAILS & STYLE PREFERENCES FIRST */}
                      <div className="space-y-5">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] font-bold tabular-nums text-[#c7757b] tracking-widest">
                            01
                          </span>
                          <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-[#2F2F2E]">
                            Style &amp; Fit Profile
                          </h2>
                          <span className="flex-1 h-px bg-stone-200/70" />
                        </div>

                        {/* BRA DETAILS */}
                        {activeCategory === 'Bra' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="bra-current-size" className={labelClass}>
                                Current Bra Size <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="bra-current-size"
                                type="text"
                                value={bra.currentSize}
                                onChange={(e) => {
                                  clearError('braCurrentSize');
                                  setBra((p) => ({ ...p, currentSize: e.target.value }));
                                }}
                                placeholder="e.g. 34B or 36C"
                                className={inputClass(Boolean(errors.braCurrentSize))}
                              />
                              {errors.braCurrentSize && (
                                <p className="mt-1 text-xs text-rose-600">{errors.braCurrentSize}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="bra-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="bra-brands"
                                type="text"
                                value={bra.brandsUsed}
                                onChange={(e) => {
                                  clearError('braBrands');
                                  setBra((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Enamor, Triumph"
                                className={inputClass(Boolean(errors.braBrands))}
                              />
                              {errors.braBrands && (
                                <p className="mt-1 text-xs text-rose-600">{errors.braBrands}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="bra-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="bra-style"
                                type="text"
                                value={bra.styleNumber}
                                onChange={(e) =>
                                  setBra((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. SB1029 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="bra-type"
                              label="Bra Type"
                              options={BRA_TYPE_OPTIONS}
                              selected={bra.braTypes}
                              onChange={(next) => setBra((p) => ({ ...p, braTypes: next }))}
                            />
                            <div>
                              <label htmlFor="bra-padding" className={labelClass}>
                                Padding
                              </label>
                              <select
                                id="bra-padding"
                                value={bra.padding}
                                onChange={(e) =>
                                  setBra((p) => ({ ...p, padding: e.target.value }))
                                }
                                className={inputClass()}
                              >
                                <option value="">Select the Option</option>
                                {BRA_PADDING_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label htmlFor="bra-wire" className={labelClass}>
                                Wire
                              </label>
                              <select
                                id="bra-wire"
                                value={bra.wire}
                                onChange={(e) =>
                                  setBra((p) => ({ ...p, wire: e.target.value }))
                                }
                                className={inputClass()}
                              >
                                <option value="">Select the Option</option>
                                {BRA_WIRE_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label htmlFor="bra-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="bra-pref"
                                type="text"
                                value={bra.preference}
                                onChange={(e) =>
                                  setBra((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. cotton cups, full support, daily comfort..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}

                        {/* PANTY DETAILS */}
                        {activeCategory === 'Panty' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="panty-current-size" className={labelClass}>
                                Current Panty Size <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="panty-current-size"
                                type="text"
                                value={panty.currentSize}
                                onChange={(e) => {
                                  clearError('pantyCurrentSize');
                                  setPanty((p) => ({ ...p, currentSize: e.target.value }));
                                }}
                                placeholder="e.g. S, M, L, XL"
                                className={inputClass(Boolean(errors.pantyCurrentSize))}
                              />
                              {errors.pantyCurrentSize && (
                                <p className="mt-1 text-xs text-rose-600">
                                  {errors.pantyCurrentSize}
                                </p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="panty-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="panty-brands"
                                type="text"
                                value={panty.brandsUsed}
                                onChange={(e) => {
                                  clearError('pantyBrands');
                                  setPanty((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Jockey, Clovia"
                                className={inputClass(Boolean(errors.pantyBrands))}
                              />
                              {errors.pantyBrands && (
                                <p className="mt-1 text-xs text-rose-600">{errors.pantyBrands}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="panty-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="panty-style"
                                type="text"
                                value={panty.styleNumber}
                                onChange={(e) =>
                                  setPanty((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. SP2011 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="panty-type"
                              label="Panty Type"
                              required
                              options={PANTY_TYPE_OPTIONS}
                              selected={panty.pantyTypes}
                              onChange={(next) => {
                                clearError('pantyTypes');
                                setPanty((p) => ({ ...p, pantyTypes: next }));
                              }}
                              error={errors.pantyTypes}
                            />
                            <div className="sm:col-span-2">
                              <MultiSelectDropdown
                                id="panty-rise"
                                label="Rise"
                                required
                                options={PANTY_RISE_OPTIONS}
                                selected={panty.rises}
                                onChange={(next) => {
                                  clearError('pantyRises');
                                  setPanty((p) => ({ ...p, rises: next }));
                                }}
                                error={errors.pantyRises}
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label htmlFor="panty-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="panty-pref"
                                type="text"
                                value={panty.preference}
                                onChange={(e) =>
                                  setPanty((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. seamless edges, 100% cotton gusset..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}

                        {/* SHAPEWEAR DETAILS */}
                        {activeCategory === 'Shapewear' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="sw-current-size" className={labelClass}>
                                Current Shapewear Size <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="sw-current-size"
                                type="text"
                                value={shapewear.currentSize}
                                onChange={(e) => {
                                  clearError('shapewearCurrentSize');
                                  setShapewear((p) => ({ ...p, currentSize: e.target.value }));
                                }}
                                placeholder="e.g. M, L, XL"
                                className={inputClass(Boolean(errors.shapewearCurrentSize))}
                              />
                              {errors.shapewearCurrentSize && (
                                <p className="mt-1 text-xs text-rose-600">
                                  {errors.shapewearCurrentSize}
                                </p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="sw-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="sw-brands"
                                type="text"
                                value={shapewear.brandsUsed}
                                onChange={(e) => {
                                  clearError('shapewearBrands');
                                  setShapewear((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Spanx, Wacoal"
                                className={inputClass(Boolean(errors.shapewearBrands))}
                              />
                              {errors.shapewearBrands && (
                                <p className="mt-1 text-xs text-rose-600">
                                  {errors.shapewearBrands}
                                </p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="sw-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="sw-style"
                                type="text"
                                value={shapewear.styleNumber}
                                onChange={(e) =>
                                  setShapewear((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. SW301 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="sw-type"
                              label="Type"
                              required
                              options={SHAPEWEAR_TYPE_OPTIONS}
                              selected={shapewear.shapewearTypes}
                              onChange={(next) => {
                                clearError('shapewearTypes');
                                setShapewear((p) => ({ ...p, shapewearTypes: next }));
                              }}
                              error={errors.shapewearTypes}
                            />
                            <div className="sm:col-span-2">
                              <label htmlFor="sw-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="sw-pref"
                                type="text"
                                value={shapewear.preference}
                                onChange={(e) =>
                                  setShapewear((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. saree silhouette, tummy cinch, breathable..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}

                        {/* SWIMWEAR DETAILS */}
                        {activeCategory === 'Swimwear' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="swim-current-size" className={labelClass}>
                                Current Swimwear Size <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="swim-current-size"
                                type="text"
                                value={swimwear.currentSize}
                                onChange={(e) => {
                                  clearError('swimCurrentSize');
                                  setSwimwear((p) => ({ ...p, currentSize: e.target.value }));
                                }}
                                placeholder="e.g. S, M, L, XL"
                                className={inputClass(Boolean(errors.swimCurrentSize))}
                              />
                              {errors.swimCurrentSize && (
                                <p className="mt-1 text-xs text-rose-600">
                                  {errors.swimCurrentSize}
                                </p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="swim-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="swim-brands"
                                type="text"
                                value={swimwear.brandsUsed}
                                onChange={(e) => {
                                  clearError('swimBrands');
                                  setSwimwear((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Speedo, Marks & Spencer"
                                className={inputClass(Boolean(errors.swimBrands))}
                              />
                              {errors.swimBrands && (
                                <p className="mt-1 text-xs text-rose-600">{errors.swimBrands}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="swim-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="swim-style"
                                type="text"
                                value={swimwear.styleNumber}
                                onChange={(e) =>
                                  setSwimwear((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. SM401 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="swim-type"
                              label="Swimwear Type"
                              required
                              options={SWIMWEAR_TYPE_OPTIONS}
                              selected={swimwear.swimwearTypes}
                              onChange={(next) => {
                                clearError('swimTypes');
                                setSwimwear((p) => ({ ...p, swimwearTypes: next }));
                              }}
                              error={errors.swimTypes}
                            />
                            <div className="sm:col-span-2">
                              <label htmlFor="swim-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="swim-pref"
                                type="text"
                                value={swimwear.preference}
                                onChange={(e) =>
                                  setSwimwear((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. chlorine-resistant fabric, removable pads..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}

                        {/* ACTIVEWEAR DETAILS */}
                        {activeCategory === 'Activewear' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="act-current-size" className={labelClass}>
                                Current Activewear Size <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="act-current-size"
                                type="text"
                                value={activewear.currentSize}
                                onChange={(e) => {
                                  clearError('activeCurrentSize');
                                  setActivewear((p) => ({ ...p, currentSize: e.target.value }));
                                }}
                                placeholder="e.g. S, M, L, XL"
                                className={inputClass(Boolean(errors.activeCurrentSize))}
                              />
                              {errors.activeCurrentSize && (
                                <p className="mt-1 text-xs text-rose-600">
                                  {errors.activeCurrentSize}
                                </p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="act-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="act-brands"
                                type="text"
                                value={activewear.brandsUsed}
                                onChange={(e) => {
                                  clearError('activeBrands');
                                  setActivewear((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Nike, Blissclub"
                                className={inputClass(Boolean(errors.activeBrands))}
                              />
                              {errors.activeBrands && (
                                <p className="mt-1 text-xs text-rose-600">{errors.activeBrands}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="act-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="act-style"
                                type="text"
                                value={activewear.styleNumber}
                                onChange={(e) =>
                                  setActivewear((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. AW502 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="act-type"
                              label="Activewear Type"
                              required
                              options={ACTIVEWEAR_TYPE_OPTIONS}
                              selected={activewear.activewearTypes}
                              onChange={(next) => {
                                clearError('activeTypes');
                                setActivewear((p) => ({ ...p, activewearTypes: next }));
                              }}
                              error={errors.activeTypes}
                            />
                            <div className="sm:col-span-2">
                              <label htmlFor="act-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="act-pref"
                                type="text"
                                value={activewear.preference}
                                onChange={(e) =>
                                  setActivewear((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. phone pockets, squat-proof, moisture-wicking..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}

                        {/* CYCLING DETAILS */}
                        {activeCategory === 'Cycling' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="cyc-current-size" className={labelClass}>
                                Current Cycling Size
                              </label>
                              <input
                                id="cyc-current-size"
                                type="text"
                                value={cycling.currentSize}
                                onChange={(e) =>
                                  setCycling((p) => ({ ...p, currentSize: e.target.value }))
                                }
                                placeholder="e.g. S, M, L, XL"
                                className={inputClass()}
                              />
                            </div>
                            <div>
                              <label htmlFor="cyc-brands" className={labelClass}>
                                Brands You Use <span className="text-[#d45d66]">*</span>
                              </label>
                              <input
                                id="cyc-brands"
                                type="text"
                                value={cycling.brandsUsed}
                                onChange={(e) => {
                                  clearError('cycBrands');
                                  setCycling((p) => ({ ...p, brandsUsed: e.target.value }));
                                }}
                                placeholder="e.g. SOIE, Decathlon, Rapha"
                                className={inputClass(Boolean(errors.cycBrands))}
                              />
                              {errors.cycBrands && (
                                <p className="mt-1 text-xs text-rose-600">{errors.cycBrands}</p>
                              )}
                            </div>
                            <div>
                              <label htmlFor="cyc-style" className={labelClass}>
                                Style Number If Known
                              </label>
                              <input
                                id="cyc-style"
                                type="text"
                                value={cycling.styleNumber}
                                onChange={(e) =>
                                  setCycling((p) => ({ ...p, styleNumber: e.target.value }))
                                }
                                placeholder="e.g. CY601 (Optional)"
                                className={inputClass()}
                              />
                            </div>
                            <MultiSelectDropdown
                              id="cyc-type"
                              label="Cycling Apparel Type"
                              required
                              options={CYCLING_TYPE_OPTIONS}
                              selected={cycling.cyclingTypes}
                              onChange={(next) => {
                                clearError('cycTypes');
                                setCycling((p) => ({ ...p, cyclingTypes: next }));
                              }}
                              error={errors.cycTypes}
                            />
                            <div className="sm:col-span-2">
                              <label htmlFor="cyc-pref" className={labelClass}>
                                Preference if any
                              </label>
                              <input
                                id="cyc-pref"
                                type="text"
                                value={cycling.preference}
                                onChange={(e) =>
                                  setCycling((p) => ({ ...p, preference: e.target.value }))
                                }
                                placeholder="e.g. silicone leg grippers, anti-chafe seams..."
                                className={inputClass()}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 02. ENTER YOUR MEASUREMENTS SECOND */}
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <span className="text-[11px] font-bold tabular-nums text-[#c7757b] tracking-widest">
                              02
                            </span>
                            <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-[#2F2F2E] whitespace-nowrap">
                              Enter Your Measurements
                            </h2>
                            <span className="flex-1 h-px bg-stone-200/70" />
                          </div>

                          {/* Inches | cm Segmented Toggle */}
                          <div
                            className="inline-flex items-center p-0.5 rounded-lg bg-[#F6F2F0] shrink-0"
                            role="group"
                            aria-label="Measurement unit"
                          >
                            <button
                              type="button"
                              onClick={() => setUnit('in')}
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
                                unit === 'in'
                                  ? 'bg-white text-[#2F2F2E] shadow-xs'
                                  : 'text-[#676765] hover:text-[#2F2F2E]'
                              }`}
                            >
                              Inches
                            </button>
                            <button
                              type="button"
                              onClick={() => setUnit('cm')}
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
                                unit === 'cm'
                                  ? 'bg-white text-[#2F2F2E] shadow-xs'
                                  : 'text-[#676765] hover:text-[#2F2F2E]'
                              }`}
                            >
                              cm
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-[#676765] -mt-2">
                          Slide smoothly or tap an exact SOIE cm bracket below
                        </p>

                        <div className="space-y-5">
                        {activeCategory === 'Bra' && (
                          <>
                            {renderSliderControl({
                              id: 'slider-underbust',
                              label: 'Underbust (Band)',
                              cmValue: underbustCm,
                              minCm: CATEGORY_RANGES.underbust.min,
                              maxCm: CATEGORY_RANGES.underbust.max,
                              onChangeCm: applyUnderbustCm,
                              onFocusZone: () => setBraFocusZone('underbust'),
                              isSelected: Boolean(bra.underbustRange),
                            })}

                            <div className="grid grid-cols-4 gap-2">
                              {UNDERBUST_OPTIONS.map((opt) => {
                                const active = bra.underbustRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => handleTapUnderbustRange(opt.range, opt.band)}
                                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {renderSliderControl({
                              id: 'slider-overbust',
                              label: 'Full Bust / Overbust (Cup)',
                              cmValue: overbustCm,
                              minCm: overbustBounds.min,
                              maxCm: overbustBounds.max,
                              onChangeCm: applyOverbustCm,
                              onFocusZone: () => setBraFocusZone('overbust'),
                              isSelected: Boolean(bra.overbustRange),
                            })}

                            <div className="grid grid-cols-3 gap-2">
                              {overbustOptions.map((opt) => {
                                const active = bra.overbustRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => handleTapOverbustRange(opt.range, opt.cup)}
                                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {(errors.braUnderbust || errors.braOverbust) && (
                              <p className="text-xs text-rose-600 font-medium">
                                {errors.braUnderbust || errors.braOverbust}
                              </p>
                            )}
                          </>
                        )}

                        {activeCategory === 'Panty' && (
                          <>
                            {renderSliderControl({
                              id: 'slider-panty-hip',
                              label: 'To Fit Hip',
                              cmValue: pantyHipCm,
                              minCm: CATEGORY_RANGES.pantyHip.min,
                              maxCm: CATEGORY_RANGES.pantyHip.max,
                              onChangeCm: applyPantyHipCm,
                              isSelected: Boolean(panty.hipRange),
                            })}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {PANTY_HIP_OPTIONS.map((opt) => {
                                const active = panty.hipRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      clearError('pantyHip');
                                      setPantyHipCm(parseRangeBounds(opt.range).mid);
                                      setPanty((prev) => ({
                                        ...prev,
                                        hipRange: opt.range,
                                        recommendedSize: opt.size,
                                      }));
                                    }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.pantyHip && (
                              <p className="text-xs text-rose-600 font-medium">{errors.pantyHip}</p>
                            )}
                          </>
                        )}

                        {activeCategory === 'Shapewear' && (
                          <>
                            {renderSliderControl({
                              id: 'slider-shapewear-hip',
                              label: 'To Fit Hip (Compression)',
                              cmValue: shapewearHipCm,
                              minCm: CATEGORY_RANGES.shapewearHip.min,
                              maxCm: CATEGORY_RANGES.shapewearHip.max,
                              onChangeCm: applyShapewearHipCm,
                              isSelected: Boolean(shapewear.hipRange),
                            })}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {SHAPEWEAR_HIP_OPTIONS.map((opt) => {
                                const active = shapewear.hipRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      clearError('shapewearHip');
                                      setShapewearHipCm(parseRangeBounds(opt.range).mid);
                                      setShapewear((prev) => ({
                                        ...prev,
                                        hipRange: opt.range,
                                        recommendedSize: opt.size,
                                      }));
                                    }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.shapewearHip && (
                              <p className="text-xs text-rose-600 font-medium">
                                {errors.shapewearHip}
                              </p>
                            )}
                          </>
                        )}

                        {activeCategory === 'Swimwear' && (
                          <>
                            {renderSliderControl({
                              id: 'slider-swimwear-hip',
                              label: 'Hip / Body Measurement',
                              cmValue: swimwearCm,
                              minCm: CATEGORY_RANGES.swimwear.min,
                              maxCm: CATEGORY_RANGES.swimwear.max,
                              onChangeCm: applySwimwearCm,
                              isSelected: Boolean(swimwear.measurementRange),
                            })}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {SWIMWEAR_SIZE_OPTIONS.map((opt) => {
                                const active = swimwear.measurementRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      clearError('swimSize');
                                      setSwimwearCm(parseRangeBounds(opt.range).mid);
                                      setSwimwear((prev) => ({
                                        ...prev,
                                        measurementRange: opt.range,
                                        recommendedSize: opt.size,
                                      }));
                                    }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.swimSize && (
                              <p className="text-xs text-rose-600 font-medium">{errors.swimSize}</p>
                            )}
                          </>
                        )}

                        {activeCategory === 'Activewear' && (
                          <>
                            {renderSliderControl({
                              id: 'slider-activewear-hip',
                              label: 'Hip / Body Measurement',
                              cmValue: activewearCm,
                              minCm: CATEGORY_RANGES.activewear.min,
                              maxCm: CATEGORY_RANGES.activewear.max,
                              onChangeCm: applyActivewearCm,
                              isSelected: Boolean(activewear.measurementRange),
                            })}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {ACTIVEWEAR_SIZE_OPTIONS.map((opt) => {
                                const active = activewear.measurementRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      clearError('activeSize');
                                      setActivewearCm(parseRangeBounds(opt.range).mid);
                                      setActivewear((prev) => ({
                                        ...prev,
                                        measurementRange: opt.range,
                                        recommendedSize: opt.size,
                                      }));
                                    }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                  >
                                    <span className="text-xs font-semibold tabular-nums">
                                      {opt.range}
                                    </span>
                                    <span
                                      className={`text-[10px] ${
                                        active ? 'text-white/90' : 'text-[#676765]'
                                      }`}
                                    >
                                      cm
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.activeSize && (
                              <p className="text-xs text-rose-600 font-medium">{errors.activeSize}</p>
                            )}
                          </>
                        )}

                        {activeCategory === 'Cycling' && (
                          <div className="space-y-5">
                            <div className="space-y-2.5">
                              {renderSliderControl({
                                id: 'slider-cycling-waist',
                                label: 'Waist Measurement',
                                cmValue: cyclingWaistCm,
                                minCm: CATEGORY_RANGES.cyclingWaist.min,
                                maxCm: CATEGORY_RANGES.cyclingWaist.max,
                                onChangeCm: applyCyclingWaistCm,
                                isSelected: Boolean(cycling.waistCm),
                              })}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {CYCLING_SIZE_OPTIONS.map((opt) => {
                                  const active = cycling.waistCm === opt.waistCm;
                                  return (
                                    <button
                                      key={`waist-${opt.size}`}
                                      type="button"
                                      aria-pressed={active}
                                      onClick={() => {
                                        clearError('cycSize');
                                        setCyclingWaistCm(Number(opt.waistCm));
                                        setCyclingCm(parseRangeBounds(opt.range).mid);
                                        setCycling((prev) => ({
                                          ...prev,
                                          waistCm: opt.waistCm,
                                          measurementRange: opt.range,
                                          recommendedSize: opt.size,
                                        }));
                                      }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                    >
                                      <span className="text-xs font-semibold tabular-nums">
                                        {opt.waistCm}
                                      </span>
                                      <span
                                        className={`text-[10px] ${
                                          active ? 'text-white/90' : 'text-[#676765]'
                                        }`}
                                      >
                                        cm · {opt.size}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="pt-4 border-t border-stone-200/70 space-y-2.5">
                              {renderSliderControl({
                                id: 'slider-cycling-hip',
                                label: 'Fit Hip Measurement',
                                cmValue: cyclingCm,
                                minCm: CATEGORY_RANGES.cycling.min,
                                maxCm: CATEGORY_RANGES.cycling.max,
                                onChangeCm: applyCyclingCm,
                                isSelected: Boolean(cycling.measurementRange),
                              })}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {CYCLING_SIZE_OPTIONS.map((opt) => {
                                  const active = cycling.measurementRange === opt.range;
                                  return (
                                    <button
                                      key={`hip-${opt.size}`}
                                      type="button"
                                      aria-pressed={active}
                                      onClick={() => {
                                        clearError('cycSize');
                                        setCyclingCm(parseRangeBounds(opt.range).mid);
                                        setCyclingWaistCm(Number(opt.waistCm));
                                        setCycling((prev) => ({
                                          ...prev,
                                          waistCm: opt.waistCm,
                                          measurementRange: opt.range,
                                          recommendedSize: opt.size,
                                        }));
                                      }}
                                      className={`min-h-[46px] px-2 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                                        active
                                          ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-sm'
                                          : 'bg-[#FBF9F8] border-stone-200/90 hover:bg-white hover:border-[#efa4a9] text-[#2F2F2E]'
                                      }`}
                                    >
                                      <span className="text-xs font-semibold tabular-nums">
                                        {opt.range}
                                      </span>
                                      <span
                                        className={`text-[10px] ${
                                          active ? 'text-white/90' : 'text-[#676765]'
                                        }`}
                                      >
                                        cm · {opt.size}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {errors.cycSize && (
                              <p className="text-xs text-rose-600 font-medium">{errors.cycSize}</p>
                            )}
                          </div>
                        )}

                        {/* MOBILE / TABLET ACTION BUTTON */}
                        <div className="pt-2 lg:hidden">
                          <button
                            type="button"
                            onClick={handleNextOrCalculateClick}
                            className={`w-full min-h-[50px] px-6 py-3 rounded-xl border text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs ${
                              nextSelectedProduct
                                ? 'bg-[#efa4a9] hover:bg-[#e79298] border-[#e59298]'
                                : 'bg-[#2F2F2E] hover:bg-[#1f1f1e] border-[#2F2F2E]'
                            }`}
                          >
                            <span>
                              {nextSelectedProduct
                                ? `Next: ${nextSelectedProduct}`
                                : 'Calculate My Sizes'}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* RIGHT STICKY STUDIO SIDEBAR: GUIDE + LIVE SIZE PREVIEW */}
                <aside className="lg:col-span-5 lg:sticky lg:top-4 space-y-4">
                  <CategoryGuideCard
                    key={activeCategory}
                    activeCategory={activeCategory}
                    braFocusZone={braFocusZone}
                    onChangeBraZone={setBraFocusZone}
                  />

                  <div className="rounded-3xl bg-[#2F2F2E] text-white p-5 sm:p-6 shadow-[0_12px_32px_-12px_rgba(47,47,46,0.45)] space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#efa4a9]">
                          Live Size Match · {activeCategory}
                        </div>
                        {activeCategory === 'Bra' ? (
                          bra.recommendedSize && braSisterSizes.length > 0 ? (
                            <div className="font-sans-clean text-lg font-bold tracking-wide text-white tabular-nums mt-1.5">
                              {braSisterSizes.join(' · ')}
                            </div>
                          ) : (
                            <div className="font-sans-clean text-sm font-medium text-white/85 mt-1.5">
                              {!bra.underbustRange && !bra.overbustRange
                                ? 'Select Underbust & Overbust'
                                : !bra.underbustRange
                                  ? 'Select Underbust measurement'
                                  : 'Select Overbust measurement'}
                            </div>
                          )
                        ) : (
                          <div className="font-sans-clean text-sm font-medium text-white/85 mt-1.5">
                            {activeSizesMap[activeCategory]
                              ? 'Synced to SOIE fit chart'
                              : 'Select measurement to view size'}
                          </div>
                        )}
                        {activeSummaryRange && (
                          <div className="font-sans-clean text-xs text-white/65 tabular-nums mt-1.5">
                            {activeSummaryRange}
                          </div>
                        )}
                        {activeSummaryStyle && (
                          <div className="text-xs text-white/80 mt-1 line-clamp-1">
                            {activeSummaryStyle}
                          </div>
                        )}
                      </div>
                      <div className="bg-white text-[#2F2F2E] rounded-2xl px-4 py-3 min-w-[86px] text-center shadow-sm shrink-0">
                        <div className="font-sans-clean text-[10px] font-semibold uppercase tracking-wider text-[#676765]">
                          Size
                        </div>
                        <div className="font-sans-clean text-2xl font-bold tracking-tight tabular-nums leading-none mt-1">
                          {activeSizesMap[activeCategory] || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={handleNextOrCalculateClick}
                        className={`w-full min-h-[50px] px-6 py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all shadow-sm ${
                          nextSelectedProduct
                            ? 'bg-[#efa4a9] hover:bg-[#e79298] text-white'
                            : 'bg-white hover:bg-[#F6F2F0] text-[#2F2F2E]'
                        }`}
                      >
                        <span>
                          {nextSelectedProduct
                            ? `Next: ${nextSelectedProduct}`
                            : 'Calculate My Sizes'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
            );
          })() : (
            /* PAGE 5 (LAST PAGE): YOUR SIZE RESULTS WITH REALISTIC STUDIO PRODUCT PHOTOS */
            <div ref={resultsRef} className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Results Card */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_24px_-8px_rgba(47,47,46,0.08)] overflow-hidden">
                <div className="px-5 sm:px-7 py-5 border-b border-stone-200/80 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F2F2E]">
                      Your Size Results
                    </h2>
                    <p className="text-xs text-[#676765] mt-0.5">
                      Live SOIE size recommendations for your selected products
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-4">
                  {/* Summary Profile Strip */}
                  <div className="rounded-xl bg-[#F6F2F0] border border-stone-200/80 px-4 py-3 font-sans-clean text-xs sm:text-sm font-semibold text-[#2F2F2E] tabular-nums tracking-wide">
                    {summaryBannerText}
                  </div>

                  {/* Stacked Category Size Cards with Realistic Product Photos */}
                  <div className="space-y-3">
                    {selectedProducts.map((cat) => {
                      const size = activeSizesMap[cat] || '—';
                      const missingInfo = activeCatMissingFields(cat);
                      const prodMeta = PRODUCT_OPTIONS.find((p) => p.id === cat);

                      let subDetail = '';
                      let rightPrimary = '';
                      let rightSecondary = '';

                      if (cat === 'Bra') {
                        subDetail = `Underbust ${bra.underbustRange} cm · Overbust ${bra.overbustRange} cm`;
                        rightPrimary =
                          braSisterSizes.length > 0 ? braSisterSizes.join(' · ') : '';
                        rightSecondary =
                          bra.braTypes.length > 0
                            ? `Best Fit: ${bra.braTypes[0]}`
                            : bra.padding
                              ? `Style: ${bra.padding}`
                              : 'Best Fit: Everyday / T-Shirt';
                      } else if (cat === 'Panty') {
                        subDetail = `To Fit Hip: ${panty.hipRange} cm${
                          panty.pantyTypes.length > 0
                            ? ` · ${panty.pantyTypes.join(', ')}`
                            : ''
                        }`;
                        rightSecondary =
                          panty.rises.length > 0 ? `Rise: ${panty.rises.join(', ')}` : '';
                      } else if (cat === 'Shapewear') {
                        subDetail = `To Fit Hip: ${shapewear.hipRange} cm${
                          shapewear.shapewearTypes.length > 0
                            ? ` · ${shapewear.shapewearTypes.join(', ')}`
                            : ''
                        }`;
                      } else if (cat === 'Swimwear') {
                        subDetail = `Measure: ${swimwear.measurementRange} cm${
                          swimwear.swimwearTypes.length > 0
                            ? ` · ${swimwear.swimwearTypes.join(', ')}`
                            : ''
                        }`;
                      } else if (cat === 'Activewear') {
                        subDetail = `Measure: ${activewear.measurementRange} cm${
                          activewear.activewearTypes.length > 0
                            ? ` · ${activewear.activewearTypes.join(', ')}`
                            : ''
                        }`;
                      } else if (cat === 'Cycling') {
                        subDetail = `${cycling.waistCm ? `Waist: ${cycling.waistCm} cm · ` : ''}Fit Hip: ${cycling.measurementRange} cm${
                          cycling.cyclingTypes.length > 0
                            ? ` · ${cycling.cyclingTypes.join(', ')}`
                            : ''
                        }`;
                      }

                      return (
                        <div
                          key={cat}
                          className="rounded-xl border border-stone-200 bg-white hover:border-[#efa4a9] p-3.5 sm:p-4 transition-colors flex items-center justify-between gap-3.5"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-2xl bg-[#FAF7F5] border border-stone-200/80 overflow-hidden shrink-0">
                              {prodMeta && (
                                <img
                                  src={prodMeta.image}
                                  alt={`${cat} product`}
                                  loading="eager"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#676765]">
                                {cat}
                              </div>
                              <div className="text-xl font-bold text-[#2F2F2E] tabular-nums leading-snug">
                                {size}
                              </div>
                              <div className="text-xs text-[#676765] mt-0.5 line-clamp-2">
                                {subDetail}
                              </div>
                              {missingInfo && (
                                <button
                                  type="button"
                                  onClick={() => handleSelectCategoryTab(cat)}
                                  className="mt-1 text-[11px] font-semibold text-[#d45d66] hover:underline"
                                >
                                  Complete required {cat} details →
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0 flex flex-col items-end justify-between gap-1.5">
                            {rightPrimary && (
                              <span className="text-xs font-semibold text-[#2F2F2E] tabular-nums">
                                {rightPrimary}
                              </span>
                            )}
                            {rightSecondary && (
                              <span className="text-[11px] text-[#676765] max-w-[140px] truncate">
                                {rightSecondary}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleSelectCategoryTab(cat)}
                              className="text-xs font-semibold text-[#676765] hover:text-[#2F2F2E] inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-1 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setChartsModalOpen(true)}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-[#F6F2F0] text-xs font-semibold text-[#2F2F2E] transition-colors whitespace-nowrap"
                    >
                      View SOIE Size Charts
                    </button>
                  </div>
                </div>
              </div>

              {/* Client Information Summary & Submit Consultation */}
              <div className="lg:col-span-4 lg:sticky lg:top-4 bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_24px_-8px_rgba(47,47,46,0.08)] p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#2F2F2E]">
                      Client Information
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppStep('client');
                      scrollToTop();
                    }}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg border border-stone-300 hover:bg-[#F6F2F0] text-xs font-semibold text-[#676765] inline-flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="rounded-xl bg-[#F6F2F0] border border-stone-200/80 p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#676765]">Full Name</span>
                    <span className="font-semibold text-[#2F2F2E] truncate">
                      {client.fullName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#676765]">Contact Number</span>
                    <span className="font-semibold text-[#2F2F2E] tabular-nums">
                      {client.contactNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#676765]">Email ID</span>
                    <span className="font-semibold text-[#2F2F2E] truncate">
                      {client.email}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenSampleModal}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>Submit Fit Consultation</span>
                </button>
              </div>
            </div>
          )}
        </main>

        {renderFooter()}
      </div>

      {/* MOBILE BOTTOM APP BAR (Compact 3-tab bar visible only below lg) */}
      {!submittedRecord && (
        <nav
          aria-label="Mobile calculator navigation"
          className="lg:hidden shrink-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-3 h-12"
        >
          <button
            type="button"
            onClick={() => {
              setAppStep('details');
              scrollToTop();
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              appStep === 'details' ? 'text-[#d46a72]' : 'text-[#676765]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Measure</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAppStep('results');
              scrollToTop();
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              appStep === 'results' ? 'text-[#d46a72]' : 'text-[#676765]'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>Results</span>
          </button>
          <button
            type="button"
            onClick={() => setChartsModalOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#676765]"
          >
            <BookOpen className="w-4 h-4" />
            <span>Size Charts</span>
          </button>
        </nav>
      )}

      <SampleInterestModal
        isOpen={sampleModalOpen}
        clientName={client.fullName}
        isSubmitting={isSubmitting}
        onClose={() => setSampleModalOpen(false)}
        onConfirmSave={handleFinalSave}
      />

      <SizeChartsModal
        isOpen={chartsModalOpen}
        initialCategory={activeCategory}
        activeSizes={activeSizesMap}
        onClose={() => setChartsModalOpen(false)}
      />

      <SheetEmailSetupModal
        isOpen={setupModalOpen}
        scriptUrl={scriptUrl}
        onSaveScriptUrl={handleSaveScriptUrl}
        onClose={() => setSetupModalOpen(false)}
      />
    </div>
  );
}
