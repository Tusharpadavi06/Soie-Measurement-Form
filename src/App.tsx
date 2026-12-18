import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  BookOpen,
  Check,
  Edit3,
  Mail,
  Send,
  SlidersHorizontal,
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
  matchOverbustCm,
  matchRangeOptionCm,
  matchUnderbustCm,
  parseRangeBounds,
  type MeasurementUnit,
} from './utils/sizeCalculator';
import { buildConsultationPdf } from './utils/pdfGenerator';
import { SoieLogo } from './components/SoieLogo';
import { CategoryIcon } from './components/CategoryIcons';
import { CategoryGuideCard } from './components/CategoryGuideCard';
import { MultiSelectDropdown } from './components/MultiSelectDropdown';
import { SampleInterestModal } from './components/SampleInterestModal';
import { SuccessReceipt } from './components/SuccessReceipt';
import { SheetEmailSetupModal } from './components/SheetEmailSetupModal';
import { SizeChartsModal } from './components/SizeChartsModal';
import { WelcomeSplash } from './components/WelcomeSplash';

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
  underbustRange: '73-77',
  bandSize: 34,
  overbustRange: '89-91',
  cupSize: 'B',
  recommendedSize: '34B',
};

const INITIAL_PANTY: PantyFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  pantyTypes: [],
  rises: [],
  preference: '',
  hipRange: '89 - 97',
  recommendedSize: 'M',
};

const INITIAL_SHAPEWEAR: ShapewearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  shapewearTypes: [],
  preference: '',
  hipRange: '90-97',
  recommendedSize: 'M',
};

const INITIAL_SWIMWEAR: SwimwearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  swimwearTypes: [],
  preference: '',
  measurementRange: '96 - 102',
  recommendedSize: 'M',
};

const INITIAL_ACTIVEWEAR: ActivewearFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  activewearTypes: [],
  preference: '',
  measurementRange: '94 - 100',
  recommendedSize: 'M',
};

const INITIAL_CYCLING: CyclingFormData = {
  currentSize: '',
  brandsUsed: '',
  styleNumber: '',
  cyclingTypes: [],
  preference: '',
  measurementRange: '95 - 100',
  recommendedSize: 'M',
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
];

export default function App() {
  const [appStep, setAppStep] = useState<'welcome' | 'client' | 'consultation'>('welcome');
  const [selectedProducts, setSelectedProducts] = useState<ProductCategory[]>([
    'Bra',
    'Panty',
    'Shapewear',
  ]);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Bra');
  const [mobileScreen, setMobileScreen] = useState<'measure' | 'results'>('measure');
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const [braFocusZone, setBraFocusZone] = useState<'underbust' | 'overbust'>('underbust');

  // Continuous slider values (in cm) synchronized cleanly with SOIE chart brackets
  const [underbustCm, setUnderbustCm] = useState<number>(75);
  const [overbustCm, setOverbustCm] = useState<number>(90);
  const [pantyHipCm, setPantyHipCm] = useState<number>(93);
  const [shapewearHipCm, setShapewearHipCm] = useState<number>(93.5);
  const [swimwearCm, setSwimwearCm] = useState<number>(99);
  const [activewearCm, setActivewearCm] = useState<number>(97);
  const [cyclingCm, setCyclingCm] = useState<number>(97.5);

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
    return localStorage.getItem(STORAGE_KEY_SCRIPT_URL) || '';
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

  const activeProductsLabel = selectedProducts.join(' · ');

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
    setMobileScreen('measure');
    if (!selectedProducts.includes(cat)) {
      setSelectedProducts((prev) =>
        PRODUCT_ORDER.filter((p) => prev.includes(p) || p === cat)
      );
    }
  };

  const handleToggleProductInclude = (
    cat: ProductCategory,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setErrors({});
    setSelectedProducts((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev; // keep at least 1 active
        const next = prev.filter((item) => item !== cat);
        if (activeCategory === cat) {
          setActiveCategory(next[0]);
        }
        return next;
      }
      return PRODUCT_ORDER.filter((p) => prev.includes(p) || p === cat);
    });
  };

  const selectAllProducts = () => {
    setErrors({});
    setSelectedProducts([...PRODUCT_ORDER]);
  };

  // Bra measurement handlers (slider + direct range tap)
  const applyUnderbustCm = (cmVal: number) => {
    clearError('braUnderbust');
    clearError('braOverbust');
    setBraFocusZone('underbust');
    setUnderbustCm(cmVal);

    const matchedBand = matchUnderbustCm(cmVal);
    const newOverbustList = getOverbustOptionsForBand(matchedBand.band);
    const currentCup = bra.cupSize || 'B';
    const matchingCup =
      newOverbustList.find((o) => o.cup === currentCup) || newOverbustList[0];

    const newOverbustMid = parseRangeBounds(matchingCup.range).mid;
    setOverbustCm(newOverbustMid);

    setBra((prev) => ({
      ...prev,
      underbustRange: matchedBand.range,
      bandSize: matchedBand.band,
      overbustRange: matchingCup.range,
      cupSize: matchingCup.cup,
      recommendedSize: `${matchedBand.band}${matchingCup.cup}`,
    }));
  };

  const handleTapUnderbustRange = (range: string, band: number) => {
    clearError('braUnderbust');
    clearError('braOverbust');
    setBraFocusZone('underbust');
    setUnderbustCm(parseRangeBounds(range).mid);

    const newOverbustList = getOverbustOptionsForBand(band);
    const currentCup = bra.cupSize || 'B';
    const matchingCup =
      newOverbustList.find((o) => o.cup === currentCup) || newOverbustList[0];

    setOverbustCm(parseRangeBounds(matchingCup.range).mid);
    setBra((prev) => ({
      ...prev,
      underbustRange: range,
      bandSize: band,
      overbustRange: matchingCup.range,
      cupSize: matchingCup.cup,
      recommendedSize: `${band}${matchingCup.cup}`,
    }));
  };

  const applyOverbustCm = (cmVal: number) => {
    clearError('braOverbust');
    setBraFocusZone('overbust');
    setOverbustCm(cmVal);

    const effectiveBand = bra.bandSize ?? 34;
    const matchedCup = matchOverbustCm(cmVal, effectiveBand);
    setBra((prev) => ({
      ...prev,
      bandSize: effectiveBand,
      underbustRange: prev.underbustRange || '73-77',
      overbustRange: matchedCup.range,
      cupSize: matchedCup.cup,
      recommendedSize: `${effectiveBand}${matchedCup.cup}`,
    }));
  };

  const handleTapOverbustRange = (range: string, cup: string) => {
    clearError('braOverbust');
    setBraFocusZone('overbust');
    setOverbustCm(parseRangeBounds(range).mid);
    const effectiveBand = bra.bandSize ?? 34;
    setBra((prev) => ({
      ...prev,
      bandSize: effectiveBand,
      underbustRange: prev.underbustRange || '73-77',
      overbustRange: range,
      cupSize: cup,
      recommendedSize: `${effectiveBand}${cup}`,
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

  const applyCyclingCm = (cmVal: number) => {
    clearError('cycSize');
    setCyclingCm(cmVal);
    const matched = matchRangeOptionCm(cmVal, CYCLING_SIZE_OPTIONS);
    setCycling((prev) => ({
      ...prev,
      measurementRange: matched.range,
      recommendedSize: matched.size,
    }));
  };

  const validateCategory = (cat: ProductCategory): Record<string, string> => {
    const e: Record<string, string> = {};

    if (cat === 'Bra') {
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
      if (swimwear.swimwearTypes.length === 0) {
        e.swimTypes = 'Select at least one Swimwear Type.';
      }
      if (!swimwear.measurementRange || !swimwear.recommendedSize) {
        e.swimSize = 'Please select your Swimwear measurement range.';
      }
    } else if (cat === 'Activewear') {
      if (activewear.activewearTypes.length === 0) {
        e.activeTypes = 'Select at least one Activewear Type.';
      }
      if (!activewear.measurementRange || !activewear.recommendedSize) {
        e.activeSize = 'Please select your Activewear measurement range.';
      }
    } else if (cat === 'Cycling') {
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
    setAppStep('consultation');
    scrollToTop();
  };

  const activeSelectedIndex = selectedProducts.indexOf(activeCategory);
  const nextSelectedProduct =
    activeSelectedIndex >= 0 && activeSelectedIndex < selectedProducts.length - 1
      ? selectedProducts[activeSelectedIndex + 1]
      : null;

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
    setMobileScreen('results');
    if (window.innerWidth >= 1024) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      scrollToTop();
    }
  };

  const handleOpenSampleModal = () => {
    const check = validateAllBeforeSubmit();
    if (!check.valid) {
      setErrors(check.errors);
      if (check.firstErrorCategory && check.firstErrorCategory !== 'client') {
        setActiveCategory(check.firstErrorCategory);
        setMobileScreen('measure');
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

    const timeoutPromise = new Promise<{ timedOut: true }>((resolve) =>
      setTimeout(() => resolve({ timedOut: true }), 2500)
    );

    const activeScriptUrl = scriptUrl.trim();
    const directWebhookPromise = activeScriptUrl
      ? fetch(activeScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            ...submission,
            pdfBase64,
            pdfFilename,
          }),
        })
          .then(() => ({ ok: true }))
          .catch(() => ({ ok: false }))
      : Promise.resolve({ ok: false });

    const serverRelayPromise = fetch('/api/consultations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submission,
        scriptUrl: activeScriptUrl,
        pdfBase64,
        pdfFilename,
      }),
    })
      .then((r) => r.json())
      .catch(() => null);

    const [, serverResult] = await Promise.all([
      Promise.race([directWebhookPromise, timeoutPromise]),
      Promise.race([serverRelayPromise, timeoutPromise]),
    ]);

    const resolvedServer =
      serverResult && !('timedOut' in serverResult) ? serverResult : null;

    submission.deliveryStatus = {
      pdfGenerated: true,
      emailSent: Boolean(resolvedServer?.emailSent) || Boolean(activeScriptUrl),
      emailNote:
        resolvedServer?.emailNote ||
        (activeScriptUrl
          ? `PDF copy emailed via Apps Script to ${submission.client.email}`
          : `PDF ready for download (connect Apps Script or SMTP to auto-email ${submission.client.email})`),
      sheetSynced: Boolean(resolvedServer?.sheetSynced) || Boolean(activeScriptUrl),
      sheetNote:
        resolvedServer?.sheetNote ||
        (activeScriptUrl
          ? 'Synced to Google Sheet tabs.'
          : 'Saved locally — paste your Google Apps Script URL in Setup to auto-sync.'),
    };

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
    setSelectedProducts(['Bra', 'Panty', 'Shapewear']);
    setActiveCategory('Bra');
    setMobileScreen('measure');
    setUnderbustCm(75);
    setOverbustCm(90);
    setPantyHipCm(93);
    setShapewearHipCm(93.5);
    setSwimwearCm(99);
    setActivewearCm(97);
    setCyclingCm(97.5);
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
    if (cat === 'Panty') {
      return (
        !panty.currentSize.trim() ||
        panty.pantyTypes.length === 0 ||
        panty.rises.length === 0
      );
    }
    if (cat === 'Shapewear') {
      return (
        !shapewear.currentSize.trim() ||
        shapewear.shapewearTypes.length === 0
      );
    }
    if (cat === 'Swimwear') {
      return (
        !swimwear.currentSize.trim() ||
        swimwear.swimwearTypes.length === 0
      );
    }
    if (cat === 'Activewear') {
      return activewear.activewearTypes.length === 0;
    }
    if (cat === 'Cycling') {
      return cycling.cyclingTypes.length === 0;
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
  }: {
    id: string;
    label: string;
    cmValue: number;
    minCm: number;
    maxCm: number;
    onChangeCm: (nextCm: number) => void;
    onFocusZone?: () => void;
  }) => {
    const displayMin = unit === 'in' ? cmToInches(minCm) : minCm;
    const displayMax = unit === 'in' ? cmToInches(maxCm) : maxCm;
    const displayVal = unit === 'in' ? cmToInches(cmValue) : Math.round(cmValue * 10) / 10;
    const step = unit === 'in' ? 0.2 : 0.5;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={id} className="text-sm font-semibold text-[#2F2F2E]">
            {label}
          </label>
          <div className="flex items-center rounded-lg border border-stone-300 bg-white overflow-hidden">
            <input
              type="number"
              aria-label={`${label} numeric value in ${unit}`}
              min={displayMin}
              max={displayMax}
              step={step}
              value={displayVal}
              onFocus={onFocusZone}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isFinite(parsed)) return;
                const clampedDisplay = Math.min(Math.max(parsed, displayMin), displayMax);
                const nextCm = unit === 'in' ? inchesToCm(clampedDisplay) : clampedDisplay;
                onChangeCm(nextCm);
              }}
              className="w-16 px-2 py-1.5 text-right text-sm font-bold tabular-nums text-[#2F2F2E] focus:outline-none"
            />
            <span className="px-2 py-1.5 bg-[#F6F2F0] text-xs font-semibold text-[#676765] border-l border-stone-200">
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
          value={Math.min(Math.max(cmValue, minCm), maxCm)}
          onFocus={onFocusZone}
          onChange={(e) => onChangeCm(Number(e.target.value))}
          className="w-full soie-slider bg-stone-200"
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

  if (appStep === 'client') {
    return (
      <div className="h-dvh overflow-hidden bg-[#F6F2F0] flex flex-col">
        {/* FROZEN & CENTERED SOIE APP HEADER */}
        <header className="shrink-0 z-40 bg-[#efa4a9] text-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-col items-center justify-center text-center">
            <SoieLogo variant="header" className="h-8 sm:h-9 mx-auto" />
            <span className="mt-0.5 text-xs sm:text-sm font-bold tracking-wide text-white whitespace-nowrap">
              Fit &amp; Size Calculator
            </span>
          </div>
        </header>

        {/* SCROLLABLE BODY STRICTLY BELOW HEADER (HIDDEN SCROLLBAR) */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between"
        >
          {/* STEP 1: CLIENT INFORMATION PAGE */}
          <main className="flex-1 w-full max-w-xl mx-auto px-4 py-8 sm:py-12 flex items-center">
          <section className="w-full bg-white rounded-2xl border border-stone-200/90 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="pb-3 border-b border-stone-200/80">
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F2F2E]">
                Client Information
              </h1>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="client-name"
                  className="block text-xs font-medium text-[#2F2F2E] mb-1.5"
                >
                  Full Name <span className="text-[#d45d66]">*</span>
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={client.fullName}
                  onChange={(e) => {
                    clearError('fullName');
                    setClient((prev) => ({ ...prev, fullName: e.target.value }));
                  }}
                  placeholder="e.g. Priya Sharma"
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                    errors.fullName ? 'border-rose-400' : 'border-stone-300'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="client-contact"
                  className="block text-xs font-medium text-[#2F2F2E] mb-1.5"
                >
                  Contact Number <span className="text-[#d45d66]">*</span>
                </label>
                <input
                  id="client-contact"
                  type="tel"
                  value={client.contactNumber}
                  onChange={(e) => {
                    clearError('contactNumber');
                    setClient((prev) => ({ ...prev, contactNumber: e.target.value }));
                  }}
                  placeholder="e.g. 9876543210"
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                    errors.contactNumber ? 'border-rose-400' : 'border-stone-300'
                  }`}
                />
                {errors.contactNumber && (
                  <p className="mt-1 text-xs text-rose-600">{errors.contactNumber}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="client-email"
                  className="block text-xs font-medium text-[#2F2F2E] mb-1.5"
                >
                  Email ID <span className="text-[#d45d66]">*</span>
                </label>
                <input
                  id="client-email"
                  type="email"
                  value={client.email}
                  onChange={(e) => {
                    clearError('email');
                    setClient((prev) => ({ ...prev, email: e.target.value }));
                  }}
                  placeholder="e.g. priya@example.com"
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                    errors.email ? 'border-rose-400' : 'border-stone-300'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueFromClient}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <span>Continue to Fit Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </main>

        {/* COMPACT BOTTOM FOOTER */}
        <footer className="w-full max-w-6xl mx-auto px-4 py-3 border-t border-stone-200/70 text-center space-y-0.5 text-xs text-[#676765]">
          <div className="font-semibold tracking-[0.2em] text-[#2F2F2E]">SOIE</div>
          <div>Official Intimate Wear Fit &amp; Size Consultation</div>
          <div>© {new Date().getFullYear()} SOIE · All rights reserved</div>
        </footer>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-[#F6F2F0] flex flex-col">
      {/* FROZEN & CENTERED SOIE APP HEADER */}
      <header className="shrink-0 z-40 bg-[#efa4a9] text-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-col items-center justify-center text-center">
          <SoieLogo variant="header" className="h-8 sm:h-9 mx-auto" />
          <span className="mt-0.5 text-xs sm:text-sm font-bold tracking-wide text-white whitespace-nowrap">
            Fit &amp; Size Calculator
          </span>
        </div>
      </header>

      {/* SCROLLABLE BODY STRICTLY BELOW HEADER (HIDDEN SCROLLBAR) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between"
      >

      {/* MAIN CALCULATOR & RESULTS WORKSPACE */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-5">
        {submittedRecord ? (
          <div className="max-w-4xl mx-auto">
            <SuccessReceipt
              submission={submittedRecord}
              onReset={handleReset}
              onOpenSetup={() => setSetupModalOpen(true)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* HORIZONTAL CATEGORY STRIP WITH 3D STUDIO PRODUCT PHOTOS */}
            <section className="bg-white rounded-2xl border border-stone-200/90 p-3.5 sm:p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="text-xs sm:text-sm font-semibold text-[#2F2F2E]">
                  Products Included in this Consultation
                </div>
                <button
                  type="button"
                  onClick={selectAllProducts}
                  className="min-h-[32px] px-3 py-1 rounded-lg border border-stone-300 bg-[#F6F2F0]/60 hover:bg-[#F6F2F0] text-xs font-semibold text-[#676765] whitespace-nowrap transition-colors"
                >
                  Select All (6)
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {PRODUCT_OPTIONS.map((opt) => {
                  const isActiveTab = activeCategory === opt.id;
                  const isIncluded = selectedProducts.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectCategoryTab(opt.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectCategoryTab(opt.id);
                        }
                      }}
                      className={`relative rounded-xl border px-2 pt-2.5 pb-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all select-none ${
                        isActiveTab
                          ? 'bg-[#676765] border-[#555553] text-white shadow-sm'
                          : isIncluded
                            ? 'bg-[#efa4a9]/12 border-[#efa4a9] text-[#2F2F2E] hover:bg-[#efa4a9]/20'
                            : 'bg-[#F6F2F0]/50 border-stone-200 text-[#676765] hover:border-stone-300'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`${isIncluded ? 'Exclude' : 'Include'} ${opt.label} in consultation`}
                        aria-pressed={isIncluded}
                        onClick={(e) => handleToggleProductInclude(opt.id, e)}
                        className={`absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                          isIncluded
                            ? 'bg-[#efa4a9] border-[#e59298] text-white'
                            : 'bg-white border-stone-300 text-transparent hover:border-stone-400'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </button>

                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-stone-100 overflow-hidden flex items-center justify-center p-1">
                        <img
                          src={opt.image}
                          alt={`${opt.label} product view`}
                          loading="eager"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-xs font-semibold truncate max-w-full">
                        {opt.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* DUAL-PANEL CALCULATOR + RESULTS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT PANEL: DETAILS & STYLE PREFERENCES FIRST -> ENTER YOUR MEASUREMENTS */}
              <section
                className={`lg:col-span-7 bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden ${
                  mobileScreen === 'measure' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="p-5 space-y-6">
                  {/* 1. DETAILS & STYLE PREFERENCES FIRST */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
                      <h2 className="text-base font-bold text-[#2F2F2E] flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4 text-[#676765]" />
                        <span>{activeCategory} Details &amp; Style Preferences</span>
                      </h2>
                      <span className="text-xs text-[#676765]">
                        {activeCategory === 'Bra'
                          ? 'All fields optional'
                          : 'Fields marked * required for record'}
                      </span>
                    </div>
                    {/* BRA DETAILS (NO MANDATORY FIELDS) */}
                    {activeCategory === 'Bra' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="bra-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Current Bra Size
                          </label>
                          <input
                            id="bra-current-size"
                            type="text"
                            value={bra.currentSize}
                            onChange={(e) => setBra((p) => ({ ...p, currentSize: e.target.value }))}
                            placeholder="e.g. 34B or 36C"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="bra-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="bra-brands"
                            type="text"
                            value={bra.brandsUsed}
                            onChange={(e) => setBra((p) => ({ ...p, brandsUsed: e.target.value }))}
                            placeholder="e.g. SOIE, Enamor, Triumph"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="bra-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Style Number If Known
                          </label>
                          <input
                            id="bra-style"
                            type="text"
                            value={bra.styleNumber}
                            onChange={(e) => setBra((p) => ({ ...p, styleNumber: e.target.value }))}
                            placeholder="e.g. SB1029 (Optional)"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="bra-padding" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Padding
                          </label>
                          <select
                            id="bra-padding"
                            value={bra.padding}
                            onChange={(e) => setBra((p) => ({ ...p, padding: e.target.value }))}
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="bra-wire" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Wire
                          </label>
                          <select
                            id="bra-wire"
                            value={bra.wire}
                            onChange={(e) => setBra((p) => ({ ...p, wire: e.target.value }))}
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="bra-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Preference if any
                          </label>
                          <input
                            id="bra-pref"
                            type="text"
                            value={bra.preference}
                            onChange={(e) => setBra((p) => ({ ...p, preference: e.target.value }))}
                            placeholder="e.g. cotton cups, full support, daily comfort..."
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}

                    {/* PANTY DETAILS */}
                    {activeCategory === 'Panty' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="panty-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                              errors.pantyCurrentSize ? 'border-rose-400' : 'border-stone-300'
                            }`}
                          />
                          {errors.pantyCurrentSize && (
                            <p className="mt-1 text-xs text-rose-600">{errors.pantyCurrentSize}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="panty-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="panty-brands"
                            type="text"
                            value={panty.brandsUsed}
                            onChange={(e) => setPanty((p) => ({ ...p, brandsUsed: e.target.value }))}
                            placeholder="e.g. SOIE, Jockey, Clovia"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="panty-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Style Number If Known
                          </label>
                          <input
                            id="panty-style"
                            type="text"
                            value={panty.styleNumber}
                            onChange={(e) => setPanty((p) => ({ ...p, styleNumber: e.target.value }))}
                            placeholder="e.g. SP2011 (Optional)"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="panty-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Preference if any
                          </label>
                          <input
                            id="panty-pref"
                            type="text"
                            value={panty.preference}
                            onChange={(e) => setPanty((p) => ({ ...p, preference: e.target.value }))}
                            placeholder="e.g. seamless edges, 100% cotton gusset..."
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}

                    {/* SHAPEWEAR DETAILS */}
                    {activeCategory === 'Shapewear' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="sw-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                              errors.shapewearCurrentSize ? 'border-rose-400' : 'border-stone-300'
                            }`}
                          />
                          {errors.shapewearCurrentSize && (
                            <p className="mt-1 text-xs text-rose-600">
                              {errors.shapewearCurrentSize}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="sw-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="sw-brands"
                            type="text"
                            value={shapewear.brandsUsed}
                            onChange={(e) =>
                              setShapewear((p) => ({ ...p, brandsUsed: e.target.value }))
                            }
                            placeholder="e.g. SOIE, Spanx, Wacoal"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="sw-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="sw-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}

                    {/* SWIMWEAR DETAILS */}
                    {activeCategory === 'Swimwear' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="swim-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9] ${
                              errors.swimCurrentSize ? 'border-rose-400' : 'border-stone-300'
                            }`}
                          />
                          {errors.swimCurrentSize && (
                            <p className="mt-1 text-xs text-rose-600">{errors.swimCurrentSize}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="swim-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="swim-brands"
                            type="text"
                            value={swimwear.brandsUsed}
                            onChange={(e) =>
                              setSwimwear((p) => ({ ...p, brandsUsed: e.target.value }))
                            }
                            placeholder="e.g. SOIE, Speedo, Marks & Spencer"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="swim-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="swim-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}

                    {/* ACTIVEWEAR DETAILS */}
                    {activeCategory === 'Activewear' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="act-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Current Activewear Size
                          </label>
                          <input
                            id="act-current-size"
                            type="text"
                            value={activewear.currentSize}
                            onChange={(e) =>
                              setActivewear((p) => ({ ...p, currentSize: e.target.value }))
                            }
                            placeholder="e.g. S, M, L, XL"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="act-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="act-brands"
                            type="text"
                            value={activewear.brandsUsed}
                            onChange={(e) =>
                              setActivewear((p) => ({ ...p, brandsUsed: e.target.value }))
                            }
                            placeholder="e.g. SOIE, Nike, Blissclub"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="act-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="act-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}

                    {/* CYCLING DETAILS */}
                    {activeCategory === 'Cycling' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="cyc-current-size" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="cyc-brands" className="block text-xs font-medium text-[#2F2F2E] mb-1">
                            Brands You Use
                          </label>
                          <input
                            id="cyc-brands"
                            type="text"
                            value={cycling.brandsUsed}
                            onChange={(e) =>
                              setCycling((p) => ({ ...p, brandsUsed: e.target.value }))
                            }
                            placeholder="e.g. SOIE, Decathlon, Rapha"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                        <div>
                          <label htmlFor="cyc-style" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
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
                          <label htmlFor="cyc-pref" className="block text-xs font-medium text-[#2F2F2E] mb-1">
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
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#efa4a9]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. ENTER YOUR MEASUREMENTS SECOND */}
                  <div className="pt-5 border-t border-stone-200/80 space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-[#2F2F2E] leading-tight">
                          Enter Your Measurements
                        </h1>
                        <p className="text-xs text-[#676765] mt-0.5">
                          {activeCategory} Size Calculator · Slide or tap exact SOIE range
                        </p>
                      </div>

                      {/* Inches | cm Segmented Toggle */}
                      <div
                        className="inline-flex items-center p-1 rounded-lg bg-[#F6F2F0] border border-stone-200 shrink-0"
                        role="group"
                        aria-label="Measurement unit"
                      >
                        <button
                          type="button"
                          onClick={() => setUnit('in')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            unit === 'in'
                              ? 'bg-[#676765] text-white shadow-xs'
                              : 'text-[#676765] hover:text-[#2F2F2E]'
                          }`}
                        >
                          Inches
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnit('cm')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            unit === 'cm'
                              ? 'bg-[#676765] text-white shadow-xs'
                              : 'text-[#676765] hover:text-[#2F2F2E]'
                          }`}
                        >
                          cm
                        </button>
                      </div>
                    </div>

                    {/* Category Measuring Guide Image + Sliders */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      <div className="md:col-span-5">
                        <CategoryGuideCard
                          key={activeCategory}
                          activeCategory={activeCategory}
                          braFocusZone={braFocusZone}
                          onChangeBraZone={setBraFocusZone}
                        />
                      </div>

                      <div className="md:col-span-7 space-y-5">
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
                                    className={`min-h-[44px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                                    className={`min-h-[44px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                                    className={`min-h-[46px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                                    className={`min-h-[46px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                                    className={`min-h-[46px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                                    className={`min-h-[46px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                          <>
                            {renderSliderControl({
                              id: 'slider-cycling-hip',
                              label: 'Hip / Fit Measurement',
                              cmValue: cyclingCm,
                              minCm: CATEGORY_RANGES.cycling.min,
                              maxCm: CATEGORY_RANGES.cycling.max,
                              onChangeCm: applyCyclingCm,
                            })}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {CYCLING_SIZE_OPTIONS.map((opt) => {
                                const active = cycling.measurementRange === opt.range;
                                return (
                                  <button
                                    key={opt.range}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      clearError('cycSize');
                                      setCyclingCm(parseRangeBounds(opt.range).mid);
                                      setCycling((prev) => ({
                                        ...prev,
                                        measurementRange: opt.range,
                                        recommendedSize: opt.size,
                                      }));
                                    }}
                                    className={`min-h-[46px] px-2 py-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                                      active
                                        ? 'bg-[#efa4a9] border-[#e59298] text-white shadow-xs'
                                        : 'bg-white border-stone-200 hover:border-[#efa4a9] text-[#2F2F2E]'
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
                            {errors.cycSize && (
                              <p className="text-xs text-rose-600 font-medium">{errors.cycSize}</p>
                            )}
                          </>
                        )}

                        {/* Live Recommended Size Preview Bar */}
                        <div className="rounded-xl bg-[#676765] border border-[#555553] p-4 text-white flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs uppercase tracking-wider text-white/75 font-medium">
                              Calculated {activeCategory} Size
                            </div>
                            <div className="text-sm font-semibold mt-0.5">
                              {activeCategory === 'Bra' && braSisterSizes.length > 0
                                ? `Sister Sizes: ${braSisterSizes.join(' · ')}`
                                : 'Synced to SOIE fit chart'}
                            </div>
                          </div>
                          <div className="bg-white text-[#2F2F2E] rounded-lg px-4 py-2 min-w-[76px] text-center text-xl font-bold tabular-nums shrink-0">
                            {activeSizesMap[activeCategory] || '—'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Primary Action CTA: Next Selected Product -> OR Calculate My Sizes -> */}
                  <button
                    type="button"
                    onClick={handleNextOrCalculateClick}
                    className={`w-full min-h-[48px] px-6 py-3 rounded-xl border text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs ${
                      nextSelectedProduct
                        ? 'bg-[#efa4a9] hover:bg-[#e79298] border-[#e59298]'
                        : 'bg-[#676765] hover:bg-[#575755] border-[#555553]'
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
              </section>

              {/* RIGHT PANEL: YOUR SIZE RESULTS & CONSULTATION SUBMIT */}
              <section
                ref={resultsRef}
                className={`lg:col-span-5 space-y-4 ${
                  mobileScreen === 'results' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Results Card */}
                <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-stone-200/80 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#2F2F2E]">
                        Your Size Results
                      </h2>
                      <p className="text-xs text-[#676765] mt-0.5">
                        Live SOIE size recommendations for your selected products
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileScreen('measure')}
                      className="lg:hidden min-h-[36px] px-3 py-1 rounded-lg border border-stone-300 text-xs font-semibold text-[#676765] whitespace-nowrap"
                    >
                      Edit Measurements
                    </button>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3.5">
                    {/* Summary Profile Strip */}
                    <div className="rounded-xl bg-[#F6F2F0] border border-stone-200 px-3.5 py-2.5 text-xs font-semibold text-[#2F2F2E] tabular-nums">
                      {summaryBannerText}
                    </div>

                    {/* Stacked Category Size Cards */}
                    <div className="space-y-2.5">
                      {selectedProducts.map((cat) => {
                        const size = activeSizesMap[cat] || '—';
                        const missingInfo = activeCatMissingFields(cat);

                        let subDetail = '';
                        let rightPrimary = '';
                        let rightSecondary = '';

                        if (cat === 'Bra') {
                          subDetail = `Underbust ${bra.underbustRange} cm · Overbust ${bra.overbustRange} cm`;
                          rightPrimary =
                            braSisterSizes.length > 0
                              ? `Sister Size: ${braSisterSizes.join(' / ')}`
                              : '';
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
                          subDetail = `Measure: ${cycling.measurementRange} cm${
                            cycling.cyclingTypes.length > 0
                              ? ` · ${cycling.cyclingTypes.join(', ')}`
                              : ''
                          }`;
                        }

                        return (
                          <div
                            key={cat}
                            className={`rounded-xl border p-3.5 transition-colors flex items-start justify-between gap-3 ${
                              activeCategory === cat
                                ? 'border-[#efa4a9] bg-[#efa4a9]/5'
                                : 'border-stone-200 bg-white hover:border-stone-300'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-lg bg-[#F6F2F0] text-[#676765] flex items-center justify-center shrink-0">
                                <CategoryIcon category={cat} className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#676765]">
                                  {cat}
                                </div>
                                <div className="text-lg font-bold text-[#2F2F2E] tabular-nums leading-snug">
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
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-[#F6F2F0] text-xs font-semibold text-[#2F2F2E] transition-colors whitespace-nowrap"
                      >
                        View SOIE Size Charts
                      </button>
                    </div>
                  </div>
                </div>

                {/* Client Information Summary & Final Consultation Submit */}
                <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#2F2F2E]">
                        Client Information
                      </h3>
                      <p className="text-xs text-[#676765] mt-0.5">
                        Consultation PDF copy &amp; sheet record details
                      </p>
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

                  <div className="rounded-lg bg-[#F6F2F0]/70 px-3.5 py-2.5 text-xs text-[#676765] flex items-center gap-2">
                    <Mail className="w-4 h-4 shrink-0 text-[#676765]" />
                    <span>
                      PDF fit report will be prepared for your Email ID upon submission.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenSampleModal}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#efa4a9] hover:bg-[#e79298] border border-[#e59298] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      Submit Fit Consultation ({activeProductsLabel})
                    </span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

        {/* COMPACT BOTTOM FOOTER */}
        <footer className="w-full max-w-6xl mx-auto px-4 py-3 border-t border-stone-200/70 text-center space-y-0.5 text-xs text-[#676765]">
          <div className="font-semibold tracking-[0.2em] text-[#2F2F2E]">SOIE</div>
          <div>Official Intimate Wear Fit &amp; Size Consultation</div>
          <div>© {new Date().getFullYear()} SOIE · All rights reserved</div>
        </footer>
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
              setMobileScreen('measure');
              scrollToTop();
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              mobileScreen === 'measure' ? 'text-[#d46a72]' : 'text-[#676765]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Measure</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileScreen('results');
              scrollToTop();
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              mobileScreen === 'results' ? 'text-[#d46a72]' : 'text-[#676765]'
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
