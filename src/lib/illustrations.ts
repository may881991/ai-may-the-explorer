import type { IllustrationKey, Locale } from '../types/resource.ts';

export const HERO_ILLUSTRATION = {
  src: '/src/assets/images/hero_explorer_library_1797128657506.jpg',
  altEn:
    'Editorial illustration of an open field journal, brass compass, structured prompt index cards, and botanical sage leaves on a warm study desk.',
  altMy:
    'မှတ်စုစာအုပ်၊ သံလိုက်အိမ်မြှောင်၊ Prompt ကတ်များနှင့် သဘာဝအရွက်များ ပါဝင်သော စာကြည့်စားပွဲ ပန်းချီပုံ။',
};

export interface WorkflowStepSlide {
  step: number;
  id: string;
  src: string;
  labelEn: string;
  labelMy: string;
  titleEn: string;
  titleMy: string;
  paragraphsEn: string[];
  paragraphsMy: string[];
  outputEn: string;
  outputMy: string;
  altEn: string;
  altMy: string;
}

export const AI_WORKFLOW_01_STEPS: WorkflowStepSlide[] = [
  {
    step: 1,
    id: 'step-1',
    src: '/assets/aistudio/Step-1_d00eef7b.jpeg',
    labelEn: 'Step 1 of 4',
    labelMy: 'အဆင့် ၁ / ၄',
    titleEn: 'STEP 1 — Build Your Personal Data',
    titleMy: 'STEP 1 — ကိုယ့်ရဲ့ Data ကို တည်ဆောက်မယ်',
    paragraphsEn: [
      'Even if you do not have a resume yet, that is completely fine.',
      'Gather your education, work experience, projects, skills, and achievements in one place.',
    ],
    paragraphsMy: [
      'Resume မရှိသေးလည်း ပြဿနာမရှိပါဘူး။',
      'ကိုယ့်ရဲ့ ပညာရေး၊ အလုပ်အတွေ့အကြုံ၊ Project၊ Skill နဲ့ Achievement တွေကို စုစည်းမယ်။',
    ],
    outputEn: 'Output: Personal Career Profile',
    outputMy: 'Output: Personal Career Profile',
    altEn:
      'Step 1 of 4: Gather your education, work experience, projects, skills, and achievements into a Personal Career Profile.',
    altMy:
      'အဆင့် ၁ — ပညာရေး၊ အလုပ်အတွေ့အကြုံ၊ Project၊ Skill နဲ့ Achievement များကို Personal Career Profile အဖြစ် စုစည်းခြင်း။',
  },
  {
    step: 2,
    id: 'step-2',
    src: '/assets/aistudio/Step-2_72f5768c.jpeg',
    labelEn: 'Step 2 of 4',
    labelMy: 'အဆင့် ၂ / ၄',
    titleEn: 'STEP 2 — Build Your Resume with Prompts',
    titleMy: 'STEP 2 — Prompt တွေနဲ့ Resume တည်ဆောက်မယ်။',
    paragraphsEn: [
      'Plenty of ready-to-use prompts are included right below so you can copy and get started immediately.',
    ],
    paragraphsMy: [
      'Ready-to-Use Prompts တွေလည်း အများကြီးထည့်ပေးထားပါတယ်။',
    ],
    outputEn: 'Output: Ready-to-use AI Prompt',
    outputMy: 'Output: Ready-to-use AI Prompt',
    altEn:
      'Step 2 of 4: Copy the ready-to-use AI prompt templates to organize your real career data clearly.',
    altMy:
      'အဆင့် ၂ — ကိုယ့်ရဲ့ Data ကို AI က စနစ်တကျ စုစည်းပေးဖို့ ပေးထားတဲ့ Prompt များကို အသုံးပြုခြင်း။',
  },
  {
    step: 3,
    id: 'step-3',
    src: '/assets/aistudio/Step-3_2938bcb7.jpeg',
    labelEn: 'Step 3 of 4',
    labelMy: 'အဆင့် ၃ / ၄',
    titleEn: 'STEP 3 — Generate Output with AI',
    titleMy: 'STEP 3 — AI နဲ့ Output ထုတ်မယ်',
    paragraphsEn: [
      'Paste your prompt and career data into AI tools like ChatGPT, Gemini, Use AI, or Claude to generate the structured content you need for your resume.',
    ],
    paragraphsMy: [
      'ChatGPT, Gemini, Use AI, Claude စတဲ့ AI Tool တွေထဲမှာ Prompt နဲ့ Data ထည့်ပြီး Resume အတွက် လိုအပ်တဲ့ အကြောင်းအရာတွေ ထုတ်ယူမယ်။',
    ],
    outputEn: 'Output: Structured Resume Content',
    outputMy: 'Output: Structured Resume Content',
    altEn:
      'Step 3 of 4: Paste your prompt and career data into ChatGPT, Gemini, Use AI, or Claude to generate structured resume content.',
    altMy:
      'အဆင့် ၃ — ChatGPT၊ Gemini၊ Use AI၊ Claude စတဲ့ AI Tool များထဲမှာ Prompt နဲ့ Data ထည့်ပြီး Structured Resume Content ထုတ်ယူခြင်း။',
  },
  {
    step: 4,
    id: 'step-4',
    src: '/assets/aistudio/Step-4_36499860.jpeg',
    labelEn: 'Step 4 of 4',
    labelMy: 'အဆင့် ၄ / ၄',
    titleEn: 'STEP 4 — Design Your Resume in Canva',
    titleMy: 'STEP 4 — Canva မှာ Resume Design လုပ်မယ်',
    paragraphsEn: [
      'Place the AI-generated content into a Canva Resume Template to create your own polished resume.',
      'Then carefully review and verify every fact and detail the AI generated before exporting.',
    ],
    paragraphsMy: [
      'AI က ထုတ်ပေးထားတဲ့ Data တွေကို Canva Resume Template ထဲမှာ ထည့်ပြီး ကိုယ်ပိုင် Resume တစ်ခု ဖန်တီးမယ်။',
      'ပြီးရင် AI က ထုတ်ပေးပြီးတဲ့ အချက်အလက်တွေကို သေချာစစ်မယ်။',
    ],
    outputEn: 'Final Output: Professional Resume PDF',
    outputMy: 'Final Output: ကိုယ်ပိုင် Professional Resume PDF',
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
