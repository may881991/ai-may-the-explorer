import type { IllustrationKey, Locale } from '../types/resource.ts';

export const HERO_ILLUSTRATION = {
  src: '/src/assets/images/hero_explorer_library_1797128657506.jpg',
  altEn:
    'Editorial illustration of an open field journal, brass compass, structured prompt index cards, and botanical sage leaves on a warm study desk.',
  altMy:
    'မှတ်စုစာအုပ်၊ သံလိုက်အိမ်မြှောင်၊ Prompt ကတ်များနှင့် သဘာဝအရွက်များ ပါဝင်သော စာကြည့်စားပွဲ ပန်းချီပုံ။',
};

export interface WorkflowSlide {
  id: string;
  src: string;
  labelEn: string;
  labelMy: string;
  titleEn: string;
  titleMy: string;
  altEn: string;
  altMy: string;
}

export const AI_WORKFLOW_01_SLIDES: WorkflowSlide[] = [
  {
    id: 'cover',
    src: '/assets/aistudio/AI_Workflow-01_00a2ee43.jpeg',
    labelEn: 'Overview',
    labelMy: 'အကျဉ်းချုပ်',
    titleEn: 'AI Workflow 01: Build Your Own Resume with AI (4 Steps)',
    titleMy: 'AI Workflow 01 — ကိုယ်ပိုင် Resume တစ်ခုကို AI နဲ့ တည်ဆောက်ကြမယ် (အဆင့် ၄ ဆင့်)',
    altEn:
      'AI Workflow 01 Resume Building cover slide: 4 steps to build your own professional resume with AI by May The Explorer.',
    altMy:
      'AI Workflow 01 Resume Building မျက်နှာဖုံးပုံ — ရိုးရှင်းတဲ့ အဆင့် ၄ ဆင့်နဲ့ ကိုယ်ပိုင် Professional Resume ဖန်တီးနည်း။',
  },
  {
    id: 'step-1',
    src: '/assets/aistudio/Step-1_d00eef7b.jpeg',
    labelEn: 'Step 1',
    labelMy: 'အဆင့် ၁',
    titleEn: 'Step 1 — Build Your Personal Career Data',
    titleMy: 'STEP 1 — ကိုယ့်ရဲ့ Data ကို တည်ဆောက်မယ်',
    altEn:
      'Step 1 of 4: Gather your education, work experience, projects, skills, and achievements into a Personal Career Profile.',
    altMy:
      'အဆင့် ၁ — ပညာရေး၊ အလုပ်အတွေ့အကြုံ၊ Project၊ Skill နဲ့ Achievement များကို Personal Career Profile အဖြစ် စုစည်းခြင်း။',
  },
  {
    id: 'step-2',
    src: '/assets/aistudio/Step-2_72f5768c.jpeg',
    labelEn: 'Step 2',
    labelMy: 'အဆင့် ၂',
    titleEn: 'Step 2 — Use These Ready-to-Use AI Prompts',
    titleMy: 'STEP 2 — ဒီ Prompt တွေကို အသုံးပြုပါ',
    altEn:
      'Step 2 of 4: Copy the structured AI prompt templates to organize your real career data clearly.',
    altMy:
      'အဆင့် ၂ — ကိုယ့်ရဲ့ Data ကို AI က စနစ်တကျ စုစည်းပေးဖို့ ပေးထားတဲ့ Prompt များကို အသုံးပြုခြင်း။',
  },
  {
    id: 'step-3',
    src: '/assets/aistudio/Step-3_2938bcb7.jpeg',
    labelEn: 'Step 3',
    labelMy: 'အဆင့် ၃',
    titleEn: 'Step 3 — Generate Structured Resume Content with AI',
    titleMy: 'STEP 3 — AI နဲ့ Output ထုတ်မယ်',
    altEn:
      'Step 3 of 4: Paste your prompt and career data into ChatGPT or Gemini to generate structured resume content.',
    altMy:
      'အဆင့် ၃ — ChatGPT၊ Gemini စတဲ့ AI Tool များထဲမှာ Prompt နဲ့ Data ထည့်ပြီး Structured Resume Content ထုတ်ယူခြင်း။',
  },
  {
    id: 'step-4',
    src: '/assets/aistudio/Step-4_36499860.jpeg',
    labelEn: 'Step 4',
    labelMy: 'အဆင့် ၄',
    titleEn: 'Step 4 — Design Your Resume in Canva & Export PDF',
    titleMy: 'STEP 4 — Canva မှာ Resume Design လုပ်မယ်',
    altEn:
      'Step 4 of 4: Place your verified resume content into a Canva Resume Template and export your final Professional Resume PDF.',
    altMy:
      'အဆင့် ၄ — AI က ထုတ်ပေးထားတဲ့ Data များကို Canva Resume Template ထဲထည့်ပြီး ကိုယ်ပိုင် Professional Resume PDF ထုတ်ယူခြင်း။',
  },
];

export const RESOURCE_ILLUSTRATIONS: Record<
  IllustrationKey,
  {
    src: string;
    altEn: string;
    altMy: string;
    labelEn: string;
    fit: 'cover' | 'contain';
  }
> = {
  featured_resume: {
    src: '/assets/aistudio/AI_Workflow-01_00a2ee43.jpeg',
    altEn:
      'AI Workflow 01 Resume Building cover slide: 4 steps to build your own professional resume with AI by May The Explorer.',
    altMy:
      'AI Workflow 01 Resume Building မျက်နှာဖုံးပုံ — ရိုးရှင်းတဲ့ အဆင့် ၄ ဆင့်နဲ့ ကိုယ်ပိုင် Professional Resume ဖန်တီးနည်း။',
    labelEn: 'AI Workflow 01 — Resume Building',
    fit: 'contain',
  },
  prompts_guides: {
    src: '/src/assets/images/cat_ai_prompts_guides_1797128659158.jpg',
    altEn:
      'Editorial illustration of an open explorer sketchbook with stepping stones and a folded navy paper boat surrounded by sage leaves.',
    altMy:
      'လမ်းညွှန်ခြေလှမ်းများနှင့် စက္ကူလှေငယ်လေး ပါဝင်သော လေ့လာရေးမှတ်စုစာအုပ် ပန်းချီပုံ။',
    labelEn: 'Prompts & Beginner Guides',
    fit: 'cover',
  },
  safety_productivity: {
    src: '/src/assets/images/cat_safety_productivity_1797128661571.jpg',
    altEn:
      'Editorial illustration of a warm brass lantern illuminating a folded map, organizer tray, and protective shield emblem.',
    altMy:
      'မြေပုံနှင့် လုံခြုံရေးဒိုင်းတံဆိပ်ကို အလင်းပေးနေသော မီးအိမ် ပန်းချီပုံ။',
    labelEn: 'Safety & Productivity',
    fit: 'cover',
  },
  explorer_library: {
    src: '/src/assets/images/hero_explorer_library_1797128657506.jpg',
    altEn: HERO_ILLUSTRATION.altEn,
    altMy: HERO_ILLUSTRATION.altMy,
    labelEn: 'Explorer Field Desk',
    fit: 'cover',
  },
};

export function getIllustration(key: IllustrationKey, locale: Locale) {
  const item =
    RESOURCE_ILLUSTRATIONS[key] ?? RESOURCE_ILLUSTRATIONS.featured_resume;
  return {
    src: item.src,
    alt: locale === 'my' ? item.altMy : item.altEn,
    fit: item.fit,
  };
}
