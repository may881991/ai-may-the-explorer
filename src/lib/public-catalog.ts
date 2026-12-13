import type {
  CategoryDTO,
  ResourceDTO,
  ResourcePrompt,
} from '../types/resource.ts';

const DEFAULT_TIMESTAMP = '2026-12-13T02:32:41.089Z';

export const STATIC_CATEGORIES: CategoryDTO[] = [
  {
    id: 1,
    slug: 'ai-prompt-templates',
    nameEn: 'AI Prompt Templates',
    nameMy: 'AI Prompt နမူနာပုံစံများ',
    descriptionEn:
      'Structured, copy-ready prompt sets designed for real-world writing, planning, and career tasks.',
    descriptionMy:
      'စာရေးသားခြင်း၊ အစီအစဉ်ဆွဲခြင်းနှင့် အလုပ်အကိုင်လုပ်ငန်းများအတွက် လက်တွေ့ကူးယူအသုံးပြုနိုင်သော AI Prompt ပုံစံများ။',
    sortOrder: 1,
    publishedCount: 1,
  },
  {
    id: 2,
    slug: 'ai-beginner-guides',
    nameEn: 'AI Beginner Guides',
    nameMy: 'AI စတင်လေ့လာသူများအတွက် လမ်းညွှန်များ',
    descriptionEn:
      'Plain-language starter guides to help everyday learners understand and use AI tools with confidence.',
    descriptionMy:
      'AI ကိရိယာများကို ယုံကြည်မှုရှိရှိ နားလည်အသုံးပြုနိုင်ရန် ရိုးရှင်းစွာ ရှင်းပြထားသော စတင်လေ့လာသူ လမ်းညွှန်များ။',
    sortOrder: 2,
    publishedCount: 0,
  },
  {
    id: 3,
    slug: 'productivity-templates',
    nameEn: 'Productivity Templates',
    nameMy: 'လုပ်ငန်းစွမ်းဆောင်ရည် မြှင့်တင်ရေး ပုံစံခွက်များ',
    descriptionEn:
      'Practical planners, workflows, and reusable templates to keep daily work calm and organized.',
    descriptionMy:
      'နေ့စဉ်အလုပ်များကို စနစ်တကျနှင့် အေးဆေးစွာ စီမံနိုင်ရန် လက်တွေ့သုံး စီမံကိန်းနှင့် လုပ်ငန်းစဉ်ပုံစံခွက်များ။',
    sortOrder: 3,
    publishedCount: 0,
  },
  {
    id: 4,
    slug: 'learning-resources',
    nameEn: 'Learning Resources',
    nameMy: 'သင်ယူလေ့လာရေး အရင်းအမြစ်များ',
    descriptionEn:
      'Self-paced study frameworks, practice exercises, and bilingual glossaries for curious explorers.',
    descriptionMy:
      'စူးစမ်းလေ့လာသူများအတွက် ကိုယ်တိုင်သင်ယူနိုင်သော လေ့ကျင့်ခန်းများနှင့် နှစ်ဘာသာ ဝေါဟာရလမ်းညွှန်များ။',
    sortOrder: 4,
    publishedCount: 0,
  },
  {
    id: 5,
    slug: 'business-career-toolkits',
    nameEn: 'Business & Career Toolkits',
    nameMy: 'စီးပွားရေးနှင့် အသက်မွေးဝမ်းကျောင်း ကိရိယာအစုံများ',
    descriptionEn:
      'Focused toolkits for job applications, interviews, communication, and small-business operations.',
    descriptionMy:
      'အလုပ်လျှောက်ထားခြင်း၊ အင်တာဗျူးပြင်ဆင်ခြင်းနှင့် လုပ်ငန်းငယ်စီမံခန့်ခွဲမှုအတွက် လက်တွေ့ကိရိယာအစုံများ။',
    sortOrder: 5,
    publishedCount: 0,
  },
  {
    id: 6,
    slug: 'digital-safety-ai-checklists',
    nameEn: 'Digital Safety & AI Checklists',
    nameMy: 'ဒစ်ဂျစ်တယ်လုံခြုံရေးနှင့် AI စစ်ဆေးရန် စာရင်းများ',
    descriptionEn:
      'Clear verification checklists to protect your privacy, fact-check outputs, and use AI responsibly.',
    descriptionMy:
      'ကိုယ်ရေးလုံခြုံမှုကာကွယ်ရန်၊ အချက်အလက်မှန်ကန်မှု စစ်ဆေးရန်နှင့် AI ကို တာဝန်သိစွာ အသုံးပြုရန် စစ်ဆေးစာရင်းများ။',
    sortOrder: 6,
    publishedCount: 0,
  },
];

const STATIC_RESUME_PROMPTS: ResourcePrompt[] = [
  {
    step: 1,
    titleEn: 'Prompt 1 — ATS-Friendly Tailored Resume (Try for Step 3)',
    titleMy: 'Prompt 1 — ATS စနစ်နှင့် ကိုက်ညီသော Resume ဖန်တီးရန် (Step 3 အတွက်)',
    goalEn:
      'Use this prompt in Step 3: the AI first asks up to 5 clarifying questions about missing details and measurable results, then drafts a concise, truthful one-page ATS-friendly resume plus keyword and gap feedback.',
    goalMy:
      'Step 3 တွင် စမ်းသပ်အသုံးပြုရန် — AI က လိုအပ်သောအချက်အလက်များကို မေးခွန်း ၅ ခုအထိ အရင်မေးမြန်းပြီးမှ အမှန်တကယ်အချက်အလက်များဖြင့် ATS-friendly စာမျက်နှာ ၁ မျက်နှာ Resume နှင့် အကြံပြုချက်များ ထုတ်ပေးမည်။',
    promptEn: `Act as an expert resume strategist and professional career coach. Create a polished, ATS-friendly resume tailored to my target job. Highlight my relevant experience, skills, projects, and measurable achievements using clear, professional language. Optimize keywords based on the job description. Never invent information or achievements. Ask me questions whenever details are missing. Ensure the final resume is concise, compelling, and ready for job applications.

MY TARGET JOB: [job title]
JOB DESCRIPTION: [paste]
MY BACKGROUND: [paste old resume or messy notes: jobs, dates, education, skills, projects, achievements]

PROCESS:
1. First, ask me questions (max 5 at a time) about any missing details, especially measurable results. Do not write the resume until I answer.
2. Then create a polished, ATS-friendly, one-page resume tailored to the job description.

RULES:
- Use ONLY information I provide. Never invent facts, numbers, or achievements.
- Mark anything missing as [ADD NUMBER] instead of guessing.
- Start bullets with strong action verbs and show results.
- Optimize keywords from the job description, naturally.
- Plain text, no tables or photos, no clichés ("hard-working", "team player").
- Sections: Summary (3 lines), Experience, Skills, Education & Certifications.
- No home address or ID numbers.

AFTER THE RESUME: list the keywords you used, the job requirements I don't meet yet, and 3 ways to improve the resume.`,
    promptMy: `Act as an expert resume strategist and professional career coach. Create a polished, ATS-friendly resume tailored to my target job. Highlight my relevant experience, skills, projects, and measurable achievements using clear, professional language. Optimize keywords based on the job description. Never invent information or achievements. Ask me questions whenever details are missing. Ensure the final resume is concise, compelling, and ready for job applications.

MY TARGET JOB: [job title]
JOB DESCRIPTION: [paste]
MY BACKGROUND: [paste old resume or messy notes: jobs, dates, education, skills, projects, achievements]

PROCESS:
1. First, ask me questions (max 5 at a time) about any missing details, especially measurable results. Do not write the resume until I answer.
2. Then create a polished, ATS-friendly, one-page resume tailored to the job description.

RULES:
- Use ONLY information I provide. Never invent facts, numbers, or achievements.
- Mark anything missing as [ADD NUMBER] instead of guessing.
- Start bullets with strong action verbs and show results.
- Optimize keywords from the job description, naturally.
- Plain text, no tables or photos, no clichés ("hard-working", "team player").
- Sections: Summary (3 lines), Experience, Skills, Education & Certifications.
- No home address or ID numbers.

AFTER THE RESUME: list the keywords you used, the job requirements I don't meet yet, and 3 ways to improve the resume.`,
    tipEn:
      'Best for Step 3: Copy into ChatGPT or Gemini, paste your job description and career notes, answer the follow-up questions, then copy the verified result into Canva (Step 4).',
    tipMy:
      'Step 3 အတွက် အသင့်တော်ဆုံး — ChatGPT သို့မဟုတ် Gemini ထဲသို့ ကူးထည့်ပြီး မေးခွန်းများဖြေဆိုပြီးနောက် ထွက်လာသော စာသားကို Canva (Step 4) တွင် ထည့်သွင်းနိုင်ပါသည်။',
  },
  {
    step: 2,
    titleEn: 'Prompt 2 — Structured Markdown Executive Resume (Try for Step 3)',
    titleMy: 'Prompt 2 — စနစ်တကျ ဖွဲ့စည်းထားသော Executive & ATS Resume (Step 3 အတွက်)',
    goalEn:
      'A structured prompt with strict accuracy guardrails that outputs clean Markdown resume sections, grouped skills, action-and-result bullets, and 2–3 improvement questions.',
    goalMy:
      'တိကျမှန်ကန်မှု စည်းကမ်းများနှင့်အတူ Summary၊ Core Skills၊ Experience Bullets နှင့် ပြန်လည်တိုးတက်စေမည့် မေးခွန်း ၂–၃ ခုကို စနစ်တကျ Markdown ပုံစံဖြင့် ထုတ်ပေးသော Prompt။',
    promptEn: `# Role & Goal
You are an executive career strategist and ATS (Applicant Tracking System) resume specialist. Your task is to transform my raw career notes into a tailored, results-oriented resume aligned with the target job description provided below.

# Instructions
1. **Keyword Alignment:** Extract the core hard skills, tools, and competencies from the \`<job_description>\` and weave them naturally into the summary, skills, and experience bullets where supported by my background.
2. **Professional Summary:** Write a 3-sentence summary highlighting my years of experience, core domain expertise, and measurable value proposition.
3. **Experience Bullets:** Rewrite my past roles using the **Action Verb + Task/Project + Measurable Result** formula. Limit each role to 3–5 concise, high-impact bullets.
4. **Skills Categorization:** Group my verified skills into clean categories (e.g., Technical Skills, Project Management, Languages/Certifications) matching the job's priorities.
5. **Gap & Metric Check:** At the very end, list 2–3 brief questions pointing out where adding specific numbers, percentages, or missing keywords from the job description would strengthen the draft.

# Constraints & Guardrails
- **Strict Accuracy:** Use ONLY the facts, titles, dates, and achievements present in \`<career_profile>\`. Do not invent metrics, companies, or skills. If an achievement lacks a metric, use a \`[Insert metric, e.g., % or #]\` placeholder rather than guessing.
- **Tone & Style:** Active, concise, and professional. Omit first-person pronouns ("I", "my", "me") and clichés ("hardworking team player", "results-driven").
- **Length:** Target a clean 1-to-2-page layout (roughly 450–650 words).

# Output Format
Present the resume in clean Markdown using these exact sections:
- **[Full Name]** | [City, Country] | [Email] | [LinkedIn / Portfolio URL]
- **PROFESSIONAL SUMMARY**
- **CORE SKILLS**
- **PROFESSIONAL EXPERIENCE** (Job Title | Company | Dates, followed by bullets)
- **EDUCATION & CERTIFICATIONS**
- **SUGGESTED IMPROVEMENTS** (Your 2–3 follow-up questions)

# Input Data

<job_description>
[Paste the target job posting or role requirements here]
</job_description>

<career_profile>
- **Name & Contact:** [Your Name, Location, Contact Info, Portfolio/LinkedIn]
- **Experience:**
  - [Role 1, Company, Dates]: [Raw notes on what you built, led, improved, or delivered]
  - [Role 2, Company, Dates]: [Raw notes on responsibilities and outcomes]
- **Education:** [Degree, Institution, Graduation Year]
- **Certifications & Training:** [Relevant certifications]
- **Tools & Skills:** [Software, frameworks, methodologies, languages]
</career_profile>`,
    promptMy: `# Role & Goal
You are an executive career strategist and ATS (Applicant Tracking System) resume specialist. Your task is to transform my raw career notes into a tailored, results-oriented resume aligned with the target job description provided below.

# Instructions
1. **Keyword Alignment:** Extract the core hard skills, tools, and competencies from the \`<job_description>\` and weave them naturally into the summary, skills, and experience bullets where supported by my background.
2. **Professional Summary:** Write a 3-sentence summary highlighting my years of experience, core domain expertise, and measurable value proposition.
3. **Experience Bullets:** Rewrite my past roles using the **Action Verb + Task/Project + Measurable Result** formula. Limit each role to 3–5 concise, high-impact bullets.
4. **Skills Categorization:** Group my verified skills into clean categories (e.g., Technical Skills, Project Management, Languages/Certifications) matching the job's priorities.
5. **Gap & Metric Check:** At the very end, list 2–3 brief questions pointing out where adding specific numbers, percentages, or missing keywords from the job description would strengthen the draft.

# Constraints & Guardrails
- **Strict Accuracy:** Use ONLY the facts, titles, dates, and achievements present in \`<career_profile>\`. Do not invent metrics, companies, or skills. If an achievement lacks a metric, use a \`[Insert metric, e.g., % or #]\` placeholder rather than guessing.
- **Tone & Style:** Active, concise, and professional. Omit first-person pronouns ("I", "my", "me") and clichés ("hardworking team player", "results-driven").
- **Length:** Target a clean 1-to-2-page layout (roughly 450–650 words).

# Output Format
Present the resume in clean Markdown using these exact sections:
- **[Full Name]** | [City, Country] | [Email] | [LinkedIn / Portfolio URL]
- **PROFESSIONAL SUMMARY**
- **CORE SKILLS**
- **PROFESSIONAL EXPERIENCE** (Job Title | Company | Dates, followed by bullets)
- **EDUCATION & CERTIFICATIONS**
- **SUGGESTED IMPROVEMENTS** (Your 2–3 follow-up questions)

# Input Data

<job_description>
[Paste the target job posting or role requirements here]
</job_description>

<career_profile>
- **Name & Contact:** [Your Name, Location, Contact Info, Portfolio/LinkedIn]
- **Experience:**
  - [Role 1, Company, Dates]: [Raw notes on what you built, led, improved, or delivered]
  - [Role 2, Company, Dates]: [Raw notes on responsibilities and outcomes]
- **Education:** [Degree, Institution, Graduation Year]
- **Certifications & Training:** [Relevant certifications]
- **Tools & Skills:** [Software, frameworks, methodologies, languages]
</career_profile>`,
    tipEn:
      'Ideal when you already have your career notes ready and want a clean, structured Markdown draft to bring straight into your Canva Resume Template.',
    tipMy:
      'သင့် Career Data များ စုစည်းပြီးသားဖြစ်ပါက သပ်ရပ်သော Markdown Resume အကြမ်းတစ်ခုကို တိုက်ရိုက်ထုတ်ယူပြီး Canva တွင် ဒီဇိုင်းဆွဲရန် အထူးသင့်တော်ပါသည်။',
  },
  {
    step: 3,
    titleEn: 'Prompt 3 — Guided Career Data Interview (Great for Step 1)',
    titleMy: 'Prompt 3 — တစ်ခုချင်း မေးမြန်း၍ Career Data စုစည်းရန် (Step 1 အတွက်)',
    goalEn:
      'Start here if your notes are messy or you do not have a resume yet—the AI asks one question at a time to uncover real results and summarizes your verified facts.',
    goalMy:
      'Resume မရှိသေးသူများ သို့မဟုတ် မှတ်စုများ ပြန့်ကျဲနေသူများအတွက် — AI က မေးခွန်းတစ်ခုချင်း မေးမြန်းပြီး သင့်အတွေ့အကြုံအစစ်အမှန်များကို စနစ်တကျ စာရင်းပြုစုပေးမည်။',
    promptEn: `You are a professional resume writer and career coach.

I want to build a professional resume. Here is my background (messy is fine):

[PASTE: jobs with dates, education, certificates, skills, tools, projects, achievements]

Your job:
1. Read what I wrote.
2. Ask me questions ONE AT A TIME to fill gaps, especially numbers and results (team size, people trained, time saved, revenue, projects delivered).
3. Do NOT invent or assume anything. If something is unclear, ask.
4. After 8 to 10 questions, summarize my verified facts in a clean list and ask me to confirm.`,
    promptMy: `You are a professional resume writer and career coach.

I want to build a professional resume. Here is my background (messy is fine):

[PASTE: jobs with dates, education, certificates, skills, tools, projects, achievements]

Your job:
1. Read what I wrote.
2. Ask me questions ONE AT A TIME to fill gaps, especially numbers and results (team size, people trained, time saved, revenue, projects delivered).
3. Do NOT invent or assume anything. If something is unclear, ask.
4. After 8 to 10 questions, summarize my verified facts in a clean list and ask me to confirm.`,
    tipEn:
      'Great for Step 1: Once you confirm the clean summary list from Prompt 3, paste it directly into Prompt 1 or Prompt 2 in Step 3.',
    tipMy:
      'Step 1 အတွက် အလွန်အသုံးဝင်သည် — Prompt 3 မှရရှိသော အတည်ပြုပြီး Career Profile စာရင်းကို Step 3 တွင် Prompt 1 သို့မဟုတ် Prompt 2 ထဲသို့ ဆက်လက်ထည့်သုံးနိုင်ပါသည်။',
  },
];

export const STATIC_RESOURCES: ResourceDTO[] = [
  {
    id: 1,
    slug: 'your-resume-reimagined-with-ai',
    categoryId: 1,
    category: STATIC_CATEGORIES[0],
    resourceType: 'prompt_toolkit',
    status: 'published',
    isFeatured: true,
    titleEn: 'Your Resume, Reimagined with AI',
    titleMy:
      'AI ဖြင့် သင့် Resume ကို ပိုမိုရှင်းလင်းအားကောင်းအောင် ပြန်လည်ဖန်တီးခြင်း',
    summaryEn:
      'A practical 4-step workflow and prompt toolkit to turn your real experience into a clearer, stronger resume.',
    summaryMy:
      'ရိုးရှင်းသော အဆင့် (၄) ဆင့်ဖြင့် သင့်အတွေ့အကြုံအစစ်အမှန်များကို ကိုယ်ပိုင် Professional Resume တစ်ခုအဖြစ် ပြောင်းလဲပေးမည့် လက်တွေ့ AI Prompt ကိရိယာအစုံ။',
    bodyEn:
      'Follow these four clear steps in order—from organizing your Personal Career Profile and tailoring your prompts to generating structured resume content with AI and designing your final PDF in Canva.',
    bodyMy:
      'ကိုယ့်ရဲ့ Career Data စုစည်းခြင်းမှစ၍ Prompt အသုံးပြုခြင်း၊ AI ဖြင့် Structured Resume Content ထုတ်ယူခြင်းနှင့် Canva တွင် Professional Resume PDF ဒီဇိုင်းဆွဲခြင်းအထိ အဆင့် (၄) ဆင့်ကို အစဉ်လိုက် လုပ်ဆောင်နိုင်ပါသည်။',
    prompts: STATIC_RESUME_PROMPTS,
    responsibleAiNoteEn:
      'AI is a writing and thinking partner, not an authority on your career. Always verify every fact, date, job title, and claim generated by AI so your resume reflects your true experience. Before pasting notes into any AI tool, remove unnecessary sensitive personal information—such as national ID numbers, full street addresses, bank details, or confidential employer and client data.',
    responsibleAiNoteMy:
      'AI သည် သင့်အတွက် အကူအညီပေးသည့် ကိရိယာတစ်ခုသာဖြစ်ပြီး သင့်အတွေ့အကြုံအစစ်အမှန်ကို အစားထိုးနိုင်သူ မဟုတ်ပါ။ AI ထုတ်ပေးသော အချက်အလက်၊ ရက်စွဲ၊ ရာထူးနှင့် ဖော်ပြချက်တိုင်းကို သင့်အတွေ့အကြုံအစစ်အမှန်နှင့် ကိုက်ညီမှုရှိမရှိ အမြဲတမ်း ကိုယ်တိုင်စစ်ဆေးအတည်ပြုပါ။ ထို့အပြင် AI ကိရိယာများထဲသို့ စာသားမထည့်မီ မှတ်ပုံတင်နံပါတ်၊ နေရပ်လိပ်စာအပြည့်အစုံ၊ ဘဏ်အချက်အလက်နှင့် လုပ်ငန်းလျှို့ဝှက်ချက်များကဲ့သို့ မလိုအပ်သော ကိုယ်ရေးကိုယ်တာ အရေးကြီးအချက်အလက်များကို ဖယ်ရှားထားပါ။',
    illustrationKey: 'featured_resume',
    downloadCount: 0,
    file: null,
    publishedAt: DEFAULT_TIMESTAMP,
    createdAt: DEFAULT_TIMESTAMP,
    updatedAt: DEFAULT_TIMESTAMP,
  },
];

export type ApiFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; isStaticHostFallback: boolean };

/**
 * Safely fetches JSON from our backend API.
 * If the app is deployed on a static host where /api/* falls back to index.html
 * (Content-Type: text/html), this returns isStaticHostFallback: true instead of
 * throwing a SyntaxError on "<!doctype ...".
 */
export async function fetchApiJson<T>(url: string): Promise<ApiFetchResult<T>> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  const contentType = (res.headers.get('content-type') || '').toLowerCase();

  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      status: res.status,
      isStaticHostFallback: true,
    };
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      isStaticHostFallback: false,
    };
  }

  const data = (await res.json()) as T;
  return { ok: true, data };
}

export function getStaticFilteredResources(filters?: {
  categorySlug?: string;
  search?: string;
}): ResourceDTO[] {
  const categorySlug = filters?.categorySlug;
  const search = filters?.search?.trim().toLowerCase() ?? '';

  return STATIC_RESOURCES.filter((res) => {
    if (
      categorySlug &&
      categorySlug !== 'all' &&
      res.category.slug !== categorySlug
    ) {
      return false;
    }
    if (search) {
      const haystack = [
        res.titleEn,
        res.titleMy,
        res.summaryEn,
        res.summaryMy,
        res.bodyEn,
        res.bodyMy,
        res.category.nameEn,
        res.category.nameMy,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

export function getStaticResourceBySlug(slug: string): ResourceDTO | null {
  const normalized = slug.trim().toLowerCase();
  return STATIC_RESOURCES.find((r) => r.slug === normalized) ?? null;
}
