import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Locale, ResourceStatus, ResourceType } from '../types/resource.ts';

const STORAGE_KEY = 'mte_locale';

export interface Translations {
  brandName: string;
  nav: {
    resources: string;
    featured: string;
    categories: string;
    admin: string;
    switchLanguage: string;
    menu: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    searchPlaceholder: string;
    searchLabel: string;
    clearSearch: string;
    noSignupNote: string;
  };
  featured: {
    kicker: string;
    promptsIncluded: (count: number) => string;
    openToolkit: string;
    freeDownload: string;
    fileComingSoon: string;
  };
  library: {
    sectionTitle: string;
    allCategories: string;
    showingCount: (count: number) => string;
    categoriesDirectoryTitle: string;
    categoriesDirectorySubtitle: string;
    resourceCount: (count: number) => string;
    emptySearchTitle: string;
    emptySearchBody: string;
    emptyCategoryTitle: string;
    emptyCategoryBody: string;
    resetFilters: string;
    loadingMessage: string;
    errorTitle: string;
    retry: string;
  };
  card: {
    freeLabel: string;
    openResource: string;
    freeDownload: string;
    readOnline: string;
    filePending: string;
    promptsCount: (n: number) => string;
  };
  detail: {
    backToLibrary: string;
    freeAccess: string;
    publishedOn: string;
    downloadSectionTitle: string;
    downloadButton: string;
    downloading: string;
    downloadStarted: string;
    noRegistrationRequired: string;
    filePendingTitle: string;
    filePendingBody: string;
    copyAllPrompts: string;
    copiedAll: string;
    promptsHeading: string;
    promptsSubtitle: string;
    stepLabel: (n: number) => string;
    copyPrompt: string;
    copied: string;
    tipLabel: string;
    responsibleAiHeading: string;
    notFoundTitle: string;
    notFoundBody: string;
    shareLink: string;
    linkCopied: string;
  };
  admin: {
    title: string;
    subtitle: string;
    signInTitle: string;
    signInBody: string;
    signInButton: string;
    signOut: string;
    accessDeniedTitle: string;
    accessDeniedBody: string;
    statsPublished: string;
    statsDrafts: string;
    statsArchived: string;
    statsDownloads: string;
    newResource: string;
    editResource: string;
    saveResource: string;
    saving: string;
    cancel: string;
    publish: string;
    moveToDraft: string;
    archive: string;
    restore: string;
    featuredToggle: string;
    uploadFile: string;
    replaceFile: string;
    removeFile: string;
    previewFile: string;
    noFileAttached: string;
    allowedFormatsHint: string;
    promptsEditorTitle: string;
    addPrompt: string;
    removePrompt: string;
    categoriesTab: string;
    resourcesTab: string;
    addCategory: string;
  };
  resourceTypes: Record<ResourceType, string>;
  statuses: Record<ResourceStatus, string>;
  footer: {
    tagline: string;
    privacyNote: string;
    copyright: string;
  };
}

const EN: Translations = {
  brandName: 'May The Explorer',
  nav: {
    resources: 'Resources',
    featured: 'Featured Toolkit',
    categories: 'Categories',
    admin: 'Admin',
    switchLanguage: 'မြန်မာ',
    menu: 'Menu',
    closeMenu: 'Close',
  },
  hero: {
    kicker: 'Free Resources · English & Burmese',
    title: 'Practical AI & learning tools you can actually use today.',
    description:
      'Thoughtfully crafted prompt toolkits, beginner guides, templates, and digital safety checklists by May The Explorer—always free, clear, and accessible without registration.',
    searchPlaceholder: 'Search toolkits, guides, or topics...',
    searchLabel: 'Search free resources',
    clearSearch: 'Clear search',
    noSignupNote: 'Free forever · No sign-up required · English & Burmese',
  },
  featured: {
    kicker: 'Featured Resource',
    promptsIncluded: (count) => `4-step workflow · ${count} ready-to-use prompts`,
    openToolkit: 'Open Prompt Toolkit',
    freeDownload: 'Free Download',
    fileComingSoon: 'Prompts ready online · Downloadable file coming soon',
  },
  library: {
    sectionTitle: 'Browse the Resource Library',
    allCategories: 'All Categories',
    showingCount: (count) =>
      count === 1 ? '1 published resource' : `${count} published resources`,
    categoriesDirectoryTitle: 'Six Exploration Tracks',
    categoriesDirectorySubtitle:
      'Our library is organized across six focused areas. Select any track to filter published resources.',
    resourceCount: (count) =>
      count === 1 ? '1 resource' : `${count} resources`,
    emptySearchTitle: 'No matching resources found',
    emptySearchBody:
      'We could not find a published resource matching your search terms. Try another keyword or browse all categories.',
    emptyCategoryTitle: 'New resources are on the way for this category',
    emptyCategoryBody:
      'Nothing is published in this track yet—we only list real, verified toolkits as they are ready. Explore all resources to view what is live now.',
    resetFilters: 'Show All Resources',
    loadingMessage: 'Loading resources...',
    errorTitle: 'Unable to load resources right now',
    retry: 'Try Again',
  },
  card: {
    freeLabel: 'Free',
    openResource: 'View Resource',
    freeDownload: 'Free Download',
    readOnline: 'Read & Copy Online',
    filePending: 'File coming soon',
    promptsCount: (n) => `4-step workflow · ${n} prompts`,
  },
  detail: {
    backToLibrary: 'Back to Free Resources',
    freeAccess: 'Free Access',
    publishedOn: 'Published',
    downloadSectionTitle: 'Download Resource File',
    downloadButton: 'Free Download',
    downloading: 'Preparing file...',
    downloadStarted: 'Your download has started.',
    noRegistrationRequired: 'No registration or email required.',
    filePendingTitle: 'Downloadable file coming soon',
    filePendingBody:
      'The official downloadable file for this toolkit will be linked here once uploaded by May The Explorer. In the meantime, you can follow the 4-step visual guide and copy all prompts below.',
    copyAllPrompts: 'Copy All Prompts',
    copiedAll: 'All Prompts Copied',
    promptsHeading: 'Ready-to-Use Prompts',
    promptsSubtitle:
      'Choose the prompt that matches where you are in the 4-step workflow—start with Prompt 3 if you are organizing messy notes in Step 1, or try Prompt 1 or Prompt 2 in Step 3 to draft your tailored resume.',
    stepLabel: (n) => `Prompt ${n}`,
    copyPrompt: 'Copy Prompt',
    copied: 'Copied',
    tipLabel: 'Practical note',
    responsibleAiHeading: 'Responsible AI Reminder',
    notFoundTitle: 'Resource not found',
    notFoundBody:
      'This resource may have been archived, unpublished, or the link may be outdated.',
    shareLink: 'Copy Link',
    linkCopied: 'Link Copied',
  },
  admin: {
    title: 'Founder Resource Manager',
    subtitle:
      'Add, edit, publish, archive, and attach real downloadable files without touching code.',
    signInTitle: 'Founder Sign-In Required',
    signInBody:
      'Sign in with your authorized Google account to manage bilingual resources, categories, and downloadable files.',
    signInButton: 'Sign in with Google',
    signOut: 'Sign Out',
    accessDeniedTitle: 'Admin Access Restricted',
    accessDeniedBody:
      'Your signed-in account does not have founder admin permissions for May The Explorer.',
    statsPublished: 'Published',
    statsDrafts: 'Drafts',
    statsArchived: 'Archived',
    statsDownloads: 'Total Downloads',
    newResource: 'Add Resource',
    editResource: 'Edit Resource',
    saveResource: 'Save Resource',
    saving: 'Saving...',
    cancel: 'Cancel',
    publish: 'Publish',
    moveToDraft: 'Move to Draft',
    archive: 'Archive',
    restore: 'Restore to Draft',
    featuredToggle: 'Set as Featured Resource',
    uploadFile: 'Upload Resource File',
    replaceFile: 'Replace File',
    removeFile: 'Remove File',
    previewFile: 'Test Download',
    noFileAttached: 'No downloadable file attached yet.',
    allowedFormatsHint:
      'Approved formats: PDF, DOCX, DOC, XLSX, PPTX, TXT, MD, CSV, ZIP (max 10 MB).',
    promptsEditorTitle: 'Structured Prompts (Optional)',
    addPrompt: 'Add Prompt Step',
    removePrompt: 'Remove',
    categoriesTab: 'Categories',
    resourcesTab: 'Resources',
    addCategory: 'Add Category',
  },
  resourceTypes: {
    prompt_toolkit: 'Prompt Toolkit',
    guide: 'Beginner Guide',
    template: 'Template',
    checklist: 'Checklist',
    toolkit: 'Career Toolkit',
    learning_pack: 'Learning Resource',
  },
  statuses: {
    draft: 'Draft',
    published: 'Published',
    archived: 'Archived',
  },
  footer: {
    tagline:
      'Clear, human-centered AI learning and digital empowerment in English and Burmese.',
    privacyNote:
      'Downloads are counted anonymously without collecting personal information.',
    copyright: '© 2026 May The Explorer · maytheexplorer.com',
  },
};

const MY: Translations = {
  brandName: 'May The Explorer',
  nav: {
    resources: 'အရင်းအမြစ်များ',
    featured: 'အထူးလမ်းညွှန်',
    categories: 'အမျိုးအစားများ',
    admin: 'စီမံခန့်ခွဲမှု',
    switchLanguage: 'English',
    menu: 'မီနူး',
    closeMenu: 'ပိတ်မည်',
  },
  hero: {
    kicker: 'အခမဲ့ အရင်းအမြစ်များ · အင်္ဂလိပ်နှင့် မြန်မာ',
    title: 'ယနေ့ပင် လက်တွေ့အသုံးချနိုင်သော AI နှင့် သင်ယူရေး ကိရိယာများ။',
    description:
      'May The Explorer မှ စနစ်တကျ ဖန်တီးထားသော AI Prompt ကိရိယာအစုံများ၊ စတင်လေ့လာသူ လမ်းညွှန်များ၊ ပုံစံခွက်များနှင့် ဒစ်ဂျစ်တယ်လုံခြုံရေး စစ်ဆေးစာရင်းများ — အကောင့်ဖွင့်ရန်မလိုဘဲ အခမဲ့ အသုံးပြုနိုင်ပါသည်။',
    searchPlaceholder: 'ကိရိယာအစုံ၊ လမ်းညွှန် သို့မဟုတ် ခေါင်းစဉ် ရှာဖွေပါ...',
    searchLabel: 'အခမဲ့ အရင်းအမြစ်များ ရှာဖွေရန်',
    clearSearch: 'ရှာဖွေမှု ရှင်းမည်',
    noSignupNote: 'အမြဲတမ်း အခမဲ့ · အကောင့်ဖွင့်ရန်မလို · အင်္ဂလိပ်နှင့် မြန်မာ',
  },
  featured: {
    kicker: 'အထူးရွေးချယ်ထားသော အရင်းအမြစ်',
    promptsIncluded: (count) => `အဆင့် (၄) ဆင့် လမ်းညွှန် · Prompt ${count} ခု ပါဝင်သည်`,
    openToolkit: 'Prompt ကိရိယာအစုံ ဖွင့်ကြည့်ရန်',
    freeDownload: 'အခမဲ့ ဒေါင်းလုဒ်ရယူရန်',
    fileComingSoon: 'Prompt များကို အွန်လိုင်းတွင် ချက်ချင်းသုံးနိုင်သည် · ဖိုင် မကြာမီ ထည့်သွင်းပါမည်',
  },
  library: {
    sectionTitle: 'အရင်းအမြစ်စာကြည့်တိုက် ကြည့်ရှုရန်',
    allCategories: 'အမျိုးအစားအားလုံး',
    showingCount: (count) => `ထုတ်ဝေပြီး အရင်းအမြစ် ${count} ခု`,
    categoriesDirectoryTitle: 'လေ့လာရေး ကဏ္ဍ ၆ ခု',
    categoriesDirectorySubtitle:
      'သင့်လိုအပ်ချက်နှင့် ကိုက်ညီသော ကဏ္ဍကို ရွေးချယ်၍ ထုတ်ဝေပြီး အရင်းအမြစ်များကို ကြည့်ရှုနိုင်ပါသည်။',
    resourceCount: (count) => `အရင်းအမြစ် ${count} ခု`,
    emptySearchTitle: 'ရှာဖွေမှုနှင့် ကိုက်ညီသော အရင်းအမြစ် မတွေ့ရှိပါ',
    emptySearchBody:
      'သင်ရှာဖွေထားသော စကားလုံးနှင့် ကိုက်ညီသည့် ထုတ်ဝေပြီး အရင်းအမြစ် မရှိသေးပါ။ အခြားစကားလုံးဖြင့် ရှာဖွေကြည့်ပါ သို့မဟုတ် အမျိုးအစားအားလုံးကို ကြည့်ရှုပါ။',
    emptyCategoryTitle: 'ဤကဏ္ဍအတွက် အရင်းအမြစ်အသစ်များ ပြင်ဆင်နေပါသည်',
    emptyCategoryBody:
      'ဤကဏ္ဍတွင် လက်ရှိထုတ်ဝေပြီး အရင်းအမြစ် မရှိသေးပါ။ အမှန်တကယ် စစ်ဆေးပြီးသော ကိရိယာများကိုသာ ထုတ်ဝေပေးနေပါသည်။ လက်ရှိရရှိနိုင်သော အရင်းအမြစ်များကို ကြည့်ရှုနိုင်ပါသည်။',
    resetFilters: 'အရင်းအမြစ်အားလုံး ပြန်ကြည့်ရန်',
    loadingMessage: 'အရင်းအမြစ်များ ဖွင့်နေပါသည်...',
    errorTitle: 'အရင်းအမြစ်များကို ယခုချိန်တွင် မဖွင့်နိုင်သေးပါ',
    retry: 'ထပ်မံကြိုးစားရန်',
  },
  card: {
    freeLabel: 'အခမဲ့',
    openResource: 'အသေးစိတ် ကြည့်ရှုရန်',
    freeDownload: 'အခမဲ့ ဒေါင်းလုဒ်',
    readOnline: 'အွန်လိုင်းတွင် ဖတ်ရှုကူးယူရန်',
    filePending: 'ဒေါင်းလုဒ်ဖိုင် မကြာမီလာမည်',
    promptsCount: (n) => `အဆင့် ၄ ဆင့် · Prompt ${n} ခု`,
  },
  detail: {
    backToLibrary: 'အခမဲ့ အရင်းအမြစ်များသို့ ပြန်သွားရန်',
    freeAccess: 'အခမဲ့ အသုံးပြုနိုင်သည်',
    publishedOn: 'ထုတ်ဝေသည့်ရက်',
    downloadSectionTitle: 'အရင်းအမြစ်ဖိုင် ဒေါင်းလုဒ်ရယူရန်',
    downloadButton: 'အခမဲ့ ဒေါင်းလုဒ်ရယူရန်',
    downloading: 'ဖိုင်ပြင်ဆင်နေသည်...',
    downloadStarted: 'ဒေါင်းလုဒ် စတင်နေပါပြီ။',
    noRegistrationRequired: 'အကောင့်ဖွင့်ရန် သို့မဟုတ် အီးမေးလ်ထည့်ရန် မလိုပါ။',
    filePendingTitle: 'ဒေါင်းလုဒ်ဖိုင် မကြာမီ ထည့်သွင်းပါမည်',
    filePendingBody:
      'May The Explorer မှ တရားဝင် ဖိုင်တင်ပြီးသည့်အခါ ဤနေရာမှ တိုက်ရိုက် ဒေါင်းလုဒ်ရယူနိုင်ပါမည်။ ယခုလောလောဆယ် အဆင့် (၄) ဆင့် ရုပ်ပုံလမ်းညွှန်နှင့် အောက်ပါ Prompt များကို ချက်ချင်း ကူးယူအသုံးပြုနိုင်ပါသည်။',
    copyAllPrompts: 'Prompt အားလုံး ကူးယူရန်',
    copiedAll: 'Prompt အားလုံး ကူးယူပြီးပါပြီ',
    promptsHeading: 'ကူးယူအသုံးပြုရန် Prompt များ',
    promptsSubtitle:
      'အဆင့် ၁ တွင် မှတ်စုများ စုစည်းရန် Prompt 3 ဖြင့် စတင်နိုင်ပြီး၊ အဆင့် ၃ တွင် Resume ထုတ်ယူရန် Prompt 1 သို့မဟုတ် Prompt 2 ကို ကူးယူအသုံးပြုနိုင်ပါသည်။',
    stepLabel: (n) => `Prompt ${n}`,
    copyPrompt: 'Prompt ကူးယူရန်',
    copied: 'ကူးယူပြီးပါပြီ',
    tipLabel: 'လက်တွေ့ အကြံပြုချက်',
    responsibleAiHeading: 'AI ကို တာဝန်သိစွာ အသုံးပြုရန် သတိပေးချက်',
    notFoundTitle: 'အရင်းအမြစ် မတွေ့ရှိပါ',
    notFoundBody:
      'ဤအရင်းအမြစ်ကို သိမ်းဆည်းထားခြင်း၊ မထုတ်ဝေရသေးခြင်း သို့မဟုတ် လင့်ခ်မမှန်ကန်ခြင်း ဖြစ်နိုင်ပါသည်။',
    shareLink: 'လင့်ခ် ကူးယူရန်',
    linkCopied: 'လင့်ခ် ကူးယူပြီးပါပြီ',
  },
  admin: {
    title: 'တည်ထောင်သူ အရင်းအမြစ် စီမံခန့်ခွဲမှု',
    subtitle:
      'ကုဒ်ပြင်ဆင်ရန်မလိုဘဲ အရင်းအမြစ်အသစ်ထည့်ခြင်း၊ ပြင်ဆင်ခြင်း၊ ထုတ်ဝေခြင်းနှင့် ဖိုင်တွဲတင်ခြင်းများ ပြုလုပ်နိုင်ပါသည်။',
    signInTitle: 'တည်ထောင်သူ အကောင့်ဖြင့် ဝင်ရောက်ရန်',
    signInBody:
      'နှစ်ဘာသာ အရင်းအမြစ်များ၊ အမျိုးအစားများနှင့် ဒေါင်းလုဒ်ဖိုင်များကို စီမံခန့်ခွဲရန် ခွင့်ပြုထားသော Google အကောင့်ဖြင့် ဝင်ရောက်ပါ။',
    signInButton: 'Google ဖြင့် ဝင်ရောက်ရန်',
    signOut: 'ထွက်မည်',
    accessDeniedTitle: 'စီမံခန့်ခွဲခွင့် မရှိပါ',
    accessDeniedBody:
      'လက်ရှိဝင်ရောက်ထားသော အကောင့်သည် May The Explorer စီမံခန့်ခွဲသူ ခွင့်ပြုချက် မရှိပါ။',
    statsPublished: 'ထုတ်ဝေပြီး',
    statsDrafts: 'အကြမ်း',
    statsArchived: 'သိမ်းဆည်းပြီး',
    statsDownloads: 'စုစုပေါင်း ဒေါင်းလုဒ်',
    newResource: 'အရင်းအမြစ်အသစ် ထည့်ရန်',
    editResource: 'အရင်းအမြစ် ပြင်ဆင်ရန်',
    saveResource: 'သိမ်းဆည်းမည်',
    saving: 'သိမ်းဆည်းနေသည်...',
    cancel: 'မလုပ်တော့ပါ',
    publish: 'ထုတ်ဝေမည်',
    moveToDraft: 'အကြမ်းသို့ ရွှေ့မည်',
    archive: 'သိမ်းဆည်းမည်',
    restore: 'အကြမ်းသို့ ပြန်ယူမည်',
    featuredToggle: 'အထူးအရင်းအမြစ်အဖြစ် သတ်မှတ်ရန်',
    uploadFile: 'ဖိုင်တင်မည်',
    replaceFile: 'ဖိုင်အစားထိုးမည်',
    removeFile: 'ဖိုင်ဖယ်ရှားမည်',
    previewFile: 'ဖိုင်စမ်းသပ် ဒေါင်းလုဒ်',
    noFileAttached: 'ဒေါင်းလုဒ်ဖိုင် မတွဲထားရသေးပါ။',
    allowedFormatsHint:
      'ခွင့်ပြုဖိုင်အမျိုးအစားများ - PDF, DOCX, DOC, XLSX, PPTX, TXT, MD, CSV, ZIP (အများဆုံး 10 MB)။',
    promptsEditorTitle: 'အဆင့်လိုက် Prompt များ (ထည့်သွင်းနိုင်သည်)',
    addPrompt: 'Prompt အဆင့် ထပ်ထည့်ရန်',
    removePrompt: 'ဖယ်ရှားမည်',
    categoriesTab: 'အမျိုးအစားများ',
    resourcesTab: 'အရင်းအမြစ်များ',
    addCategory: 'အမျိုးအစားအသစ် ထည့်ရန်',
  },
  resourceTypes: {
    prompt_toolkit: 'Prompt ကိရိယာအစုံ',
    guide: 'စတင်လေ့လာသူ လမ်းညွှန်',
    template: 'ပုံစံခွက်',
    checklist: 'စစ်ဆေးရန် စာရင်း',
    toolkit: 'အသက်မွေးဝမ်းကျောင်း ကိရိယာ',
    learning_pack: 'သင်ယူရေး အရင်းအမြစ်',
  },
  statuses: {
    draft: 'အကြမ်း',
    published: 'ထုတ်ဝေပြီး',
    archived: 'သိမ်းဆည်းပြီး',
  },
  footer: {
    tagline:
      'အင်္ဂလိပ်နှင့် မြန်မာဘာသာဖြင့် ရှင်းလင်းလွယ်ကူသော AI သင်ယူရေးနှင့် ဒစ်ဂျစ်တယ်စွမ်းရည်မြှင့်တင်ရေး။',
    privacyNote:
      'ကိုယ်ရေးကိုယ်တာ အချက်အလက် မကောက်ခံဘဲ ဒေါင်းလုဒ်အရေအတွက်ကိုသာ အမည်မသိစနစ်ဖြင့် မှတ်တမ်းတင်ပါသည်။',
    copyright: '© 2026 May The Explorer · maytheexplorer.com',
  },
};

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Translations;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'my' ? 'my' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'en' ? 'my' : 'en'));
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: locale === 'my' ? MY : EN,
    }),
    [locale, setLocale, toggleLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider');
  }
  return ctx;
}
