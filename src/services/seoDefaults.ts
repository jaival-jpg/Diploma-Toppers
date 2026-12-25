import type {
  BlogPost,
  Branch,
  Paper,
  Semester,
  SeoFaqItem,
  SeoMetadata,
  SeoPageType,
  Subject,
} from '../types/academic';

export interface StaticPageSeoSeed {
  id: string;
  name: string;
  path: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string;
  h1Heading: string;
  h2Headings: string[];
  h3Headings: string[];
  mainIntro: string;
  detailedContent: string;
  faqs: SeoFaqItem[];
  imageAltText: string;
}

export const STATIC_PUBLIC_PAGES: StaticPageSeoSeed[] = [
  {
    id: 'about',
    name: 'About Us',
    path: '/about',
    seoTitle: 'About Us | DiplomaToppers',
    metaDescription:
      'Learn how DiplomaToppers organizes GTU Diploma Engineering previous year Summer and Winter question papers by branch, semester, and subject code.',
    focusKeyword: 'DiplomaToppers GTU Diploma question papers',
    secondaryKeywords: 'gtu diploma previous year question papers, gtu old paper pdf archive',
    h1Heading: 'About DiplomaToppers',
    h2Headings: [
      'Why DiplomaToppers Was Built for GTU Students',
      'How Our Question Paper Archive Is Organized',
    ],
    h3Headings: [
      'Branch and Semester Structure',
      'Direct Summer and Winter PDF Access',
    ],
    mainIntro:
      'DiplomaToppers is a student-focused academic archive built for Gujarat Technological University (GTU) Diploma Engineering students across Gujarat. Finding past question papers during semester exam preparation should be fast, reliable, and free from broken redirects or confusing login prompts. Our platform brings together verified Summer and Winter examination question papers sorted systematically by branch code, semester number (Semesters 1 through 6), and official GTU subject code so diploma learners can revise real question formats, weightage patterns, and numerical problems efficiently.',
    detailedContent:
      'Preparing for GTU semester examinations becomes significantly clearer when students can review authentic past question papers instead of guessing question formats. DiplomaToppers indexes verified Summer and Winter examination PDFs cleanly under each engineering branch, semester (Semesters 1 through 6), and subject code.\n\nEvery subject page separates Summer and Winter sessions chronologically and connects related subjects across branches so students studying common GTU courses can locate practice papers without broken links or registration walls.',
    faqs: [
      {
        question: 'Is DiplomaToppers free for GTU Diploma students?',
        answer:
          'Yes. All published GTU Diploma Engineering question papers can be viewed online and downloaded as PDF files without student registration or subscription fees.',
      },
      {
        question: 'Which engineering branches are covered on DiplomaToppers?',
        answer:
          'DiplomaToppers covers active GTU Diploma Engineering branches configured by administrators, including Computer, Civil, Electrical, and Mechanical Engineering across Semesters 1 to 6.',
      },
    ],
    imageAltText: 'DiplomaToppers academic repository banner for GTU Diploma Engineering students',
  },
  {
    id: 'contact',
    name: 'Contact Us',
    path: '/contact',
    seoTitle: 'Contact Us | DiplomaToppers',
    metaDescription:
      'Contact DiplomaToppers to request missing GTU Diploma question papers, report subject code corrections, or submit academic feedback.',
    focusKeyword: 'Contact DiplomaToppers GTU paper request',
    secondaryKeywords: 'request gtu diploma question paper, gtu old paper support',
    h1Heading: 'Contact DiplomaToppers',
    h2Headings: [
      'Request a Missing GTU Question Paper',
      'Report Subject Code or PDF Corrections',
    ],
    h3Headings: [
      'Details to Include in Your Request',
      'Editorial Review Process',
    ],
    mainIntro:
      'Reach out to the DiplomaToppers academic team whenever you need a missing GTU Diploma Engineering Summer or Winter question paper uploaded or notice a subject code or PDF correction. Students preparing for Semesters 1 to 6 across Computer, Civil, Electrical, and Mechanical Engineering frequently rely on exact paper sets for revision. By sharing your branch name, semester number, official GTU subject code, and examination session, our administrators can verify the syllabus mapping and publish clean PDF resources promptly for all students.',
    detailedContent:
      'To help us locate and publish the exact question paper quickly, include your Engineering Branch name, Semester number (1 to 6), Subject Name, GTU Subject Code, and Examination Session (Summer or Winter along with the year).\n\nRequests are reviewed regularly so active subjects receive complete historical paper sets across both Summer and Winter GTU examination cycles.',
    faqs: [
      {
        question: 'What details should I send when requesting a missing question paper?',
        answer:
          'Please include the engineering branch, semester number, subject name, official GTU subject code, and examination session with year (for example, Summer 2025).',
      },
      {
        question: 'How do I report an incorrect PDF or subject code?',
        answer:
          'Send the exact page URL and the correct GTU subject code or paper details to our listed support email so an administrator can update the record.',
      },
    ],
    imageAltText: 'Contact DiplomaToppers editorial support for GTU Diploma paper requests',
  },
  {
    id: 'privacy-policy',
    name: 'Privacy Policy',
    path: '/privacy-policy',
    seoTitle: 'Privacy Policy | DiplomaToppers',
    metaDescription:
      'Read how DiplomaToppers protects visitor privacy, handles download counters, and discloses third-party advertising cookies.',
    focusKeyword: 'DiplomaToppers privacy policy',
    secondaryKeywords: 'gtu question paper website privacy, diploma toppers cookies policy',
    h1Heading: 'Privacy Policy',
    h2Headings: [
      'Information We Do Not Collect',
      'Download Metrics and Advertising Disclosures',
    ],
    h3Headings: [
      'No Student Registration Required',
      'Third-Party Ad Network Cookies',
    ],
    mainIntro:
      'DiplomaToppers provides free public access to GTU Diploma Engineering study resources without requiring student login accounts, email sign-ups, or personal profile creation. Students across Gujarat can browse branches, semesters, subjects, and study articles and download examination question paper PDFs completely anonymously. This Privacy Policy explains how aggregate server request logs, non-identifying paper download counts, and optional third-party advertising cookies operate on our website so every visitor knows how minimal technical data is handled responsibly.',
    detailedContent:
      'Students can browse branches, semesters, subjects, study guides, and download examination PDFs anonymously. We record only aggregate per-paper download counts so popular subjects and recent exam papers remain visible.\n\nIf third-party advertising banners are enabled on public pages, advertising partners may use standard browser cookies in accordance with their own privacy policies to deliver relevant ad creatives.',
    faqs: [
      {
        question: 'Do I need to create an account or share my email to download papers?',
        answer:
          'No. Question paper PDFs on DiplomaToppers are openly accessible to students without creating an account or submitting personal details.',
      },
    ],
    imageAltText: 'DiplomaToppers visitor privacy policy information',
  },
  {
    id: 'terms-and-conditions',
    name: 'Terms and Conditions',
    path: '/terms-and-conditions',
    seoTitle: 'Terms and Conditions | DiplomaToppers',
    metaDescription:
      'Review the terms and conditions governing educational use of GTU Diploma question papers and study guides on DiplomaToppers.',
    focusKeyword: 'DiplomaToppers terms and conditions',
    secondaryKeywords: 'gtu paper archive usage terms, educational use guidelines',
    h1Heading: 'Terms and Conditions',
    h2Headings: [
      'Permitted Educational Reference Use',
      'Prohibited Automated Scraping and Resale',
    ],
    h3Headings: [
      'Student Study Rights',
      'Respecting Infrastructure Fair Use',
    ],
    mainIntro:
      'By browsing or downloading study resources on DiplomaToppers, you agree to use hosted GTU Diploma Engineering question papers, syllabus summaries, and study articles strictly for personal academic study and examination preparation. Students, teachers, and study groups are welcome to share direct links to branch, semester, and subject archives for non-commercial learning. Automated scraping, bulk mirror harvesting, commercial resale of PDFs, or server misuse is prohibited to keep fast, uninterrupted access available for every GTU diploma student.',
    detailedContent:
      'All question papers, subject directories, and study articles published on DiplomaToppers are organized to help Gujarat Technological University Diploma Engineering students practice real exam formats.\n\nAutomated scraping bots, bulk commercial redistribution, or attempts to tamper with server endpoints are prohibited to keep download speeds fast and reliable for genuine students.',
    faqs: [
      {
        question: 'Can students share paper links with classmates or study groups?',
        answer:
          'Yes. Sharing direct DiplomaToppers subject or paper links with classmates and teachers for educational study is encouraged.',
      },
    ],
    imageAltText: 'DiplomaToppers terms and conditions for educational paper downloads',
  },
  {
    id: 'disclaimer',
    name: 'Academic Disclaimer',
    path: '/disclaimer',
    seoTitle: 'Academic Disclaimer | DiplomaToppers',
    metaDescription:
      'Read the academic disclaimer clarifying DiplomaToppers independent educational status and official GTU circular verification guidance.',
    focusKeyword: 'DiplomaToppers GTU academic disclaimer',
    secondaryKeywords: 'gtu unofficial study archive disclaimer, gtu circular verification',
    h1Heading: 'Academic Disclaimer',
    h2Headings: [
      'Independent Educational Resource Notice',
      'Verifying Official GTU Syllabus and Circulars',
    ],
    h3Headings: [
      'Official University Authority',
      'Accuracy of Archived Question Papers',
    ],
    mainIntro:
      'DiplomaToppers is an independent student educational platform created to make GTU Diploma Engineering previous year question papers easier to locate and study, and is not officially affiliated with Gujarat Technological University (GTU). While administrators organize every branch, semester, subject code, and Summer or Winter paper PDF carefully, official curriculum revisions, updated exam patterns, marking schemes, and examination timetables are published exclusively by GTU. Students should always verify current academic circulars and syllabus notices from official university channels before appearing in exams.',
    detailedContent:
      'While administrators carefully organize question papers by branch, semester, and subject code, curriculum revisions, syllabus updates, and exam timetables are issued exclusively by Gujarat Technological University.\n\nStudents should cross-check current subject codes, updated syllabus weightage, and examination schedules with official GTU university circulars before final exam preparation.',
    faqs: [
      {
        question: 'Is DiplomaToppers an official GTU website?',
        answer:
          'No. DiplomaToppers is an independent educational archive built to help GTU Diploma Engineering students access past question papers more easily.',
      },
    ],
    imageAltText: 'DiplomaToppers GTU academic disclaimer notice',
  },
];

export interface SeoPageDescriptor {
  seoId: string;
  pageType: SeoPageType;
  pageReferenceId: string;
  pageName: string;
  pagePath: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultCanonical: string;
  defaultFocusKeyword: string;
  defaultSecondaryKeywords: string;
  defaultH1Heading: string;
  defaultH2Headings: string[];
  defaultH3Headings: string[];
  defaultMainIntro: string;
  defaultDetailedContent: string;
  defaultFaqs: SeoFaqItem[];
  defaultImageAltText: string;
  hasBreadcrumbs: boolean;
  hasStructuredData: boolean;
  hasInternalLinks: boolean;
  isPublished: boolean;
  entityUpdatedAt?: string;
}

export function cleanTemplateValue(val?: string): string {
  if (!val || typeof val !== 'string') return '';
  return val
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSingleLineText(val?: string): string {
  if (!val || typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim();
}

export function cleanBranchName(branchName?: string): string {
  const cleaned = cleanTemplateValue(branchName)
    .replace(/^Diploma\s+(?:in\s+)?/i, '')
    .trim();
  return cleaned || cleanTemplateValue(branchName) || 'Engineering';
}

export function formatSubjectWithCode(name?: string, code?: string): string {
  const cleanName = cleanTemplateValue(name) || 'GTU Subject';
  const cleanCode = cleanTemplateValue(code);
  if (!cleanCode || cleanCode === '0000000') return cleanName;
  if (cleanName.toUpperCase().includes(cleanCode.toUpperCase())) {
    return cleanName;
  }
  return `${cleanName} (${cleanCode})`;
}

export function getSeoDocId(pageType: SeoPageType, pageReferenceId: string): string {
  const safeRef = pageReferenceId.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
  return `seo-${pageType}-${safeRef}`.slice(0, 128);
}

export function normalizePagePath(path: string): string {
  const clean = path.trim().split('?')[0].split('#')[0];
  if (!clean || clean === '/') return '/';
  return clean.replace(/\/+$/, '');
}

export function normalizeHttpOrigin(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed.includes('MY_APP_URL') || !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveSiteOrigin(siteUrl?: string, fallbackOrigin?: string): string {
  const validSiteUrl = normalizeHttpOrigin(siteUrl);
  if (validSiteUrl) return validSiteUrl;

  const validFallback = normalizeHttpOrigin(fallbackOrigin);
  if (validFallback) return validFallback;

  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'https://diplomatoppers.vercel.app';
}

export function buildCanonicalUrl(
  pagePath: string,
  siteUrl?: string,
  fallbackOrigin?: string
): string {
  const base = resolveSiteOrigin(siteUrl, fallbackOrigin);
  const norm = normalizePagePath(pagePath);
  return norm === '/' ? `${base}/` : `${base}${norm}`;
}

function summarizeRealSessions(papers: Paper[]): string {
  if (papers.length === 0) return '';
  const labels = Array.from(
    new Set(
      [...papers]
        .sort((a, b) => b.examYear - a.examYear)
        .slice(0, 6)
        .map((p) => `${p.examSession} ${p.examYear}`)
    )
  );
  return labels.join(', ');
}

function describeSemesterStage(semNum: number): string {
  if (semNum <= 2) {
    return 'foundational engineering science, mathematics, and core technical principles';
  }
  if (semNum <= 4) {
    return 'intermediate department-core theory, practical problem solving, and system concepts';
  }
  return 'advanced applied engineering subjects, design problems, and final-year diploma topics';
}

export function buildHomeSeoDefaults(
  siteUrl?: string,
  fallbackOrigin?: string,
  siteDescription?: string,
  stats?: {
    branchCount?: number;
    subjectCount?: number;
    paperCount?: number;
    branchNames?: string[];
  }
): SeoPageDescriptor {
  const pagePath = '/';
  const branchCount = stats?.branchCount ?? 4;
  const subjectCount = stats?.subjectCount ?? 0;
  const paperCount = stats?.paperCount ?? 0;
  const cleanBranches =
    stats?.branchNames && stats.branchNames.length > 0
      ? stats.branchNames.map((b) => cleanBranchName(b))
      : ['Computer Engineering', 'Civil Engineering', 'Electrical Engineering', 'Mechanical Engineering'];
  const branchSample = cleanBranches.join(', ');

  const description =
    normalizeSingleLineText(siteDescription) ||
    `Browse GTU Diploma previous year Summer and Winter question papers PDF across ${branchCount} engineering branches (${branchSample}) for Semesters 1 to 6 on DiplomaToppers.`;

  const liveInventoryClause =
    paperCount > 0
      ? `Our active archive currently organizes ${paperCount} verified question paper PDF${paperCount === 1 ? '' : 's'} spanning ${subjectCount} GTU Diploma subject${subjectCount === 1 ? '' : 's'} across ${branchCount} engineering branches (${branchSample}).`
      : `This directory covers ${branchCount} GTU Diploma Engineering branches (${branchSample}) structured cleanly across Semesters 1 through 6 as subjects and question papers are published.`;

  const mainIntro = `Explore Gujarat Technological University (GTU) Diploma Engineering previous year Summer and Winter question papers organized cleanly by branch, semester, and official subject code. ${liveInventoryClause} Instead of hunting across scattered links or outdated folders, students can open any engineering stream from Semester 1 to Semester 6, compare Summer and Winter examination cycles side by side, view PDFs directly inside the browser, and download copies for timed practice before GTU semester exams.`;

  return {
    seoId: getSeoDocId('home', 'home'),
    pageType: 'home',
    pageReferenceId: 'home',
    pageName: 'Homepage',
    pagePath,
    defaultTitle: 'GTU Diploma All Previous year papers PDF | All Branch & Semester',
    defaultDescription: description,
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: 'GTU diploma previous year question papers',
    defaultSecondaryKeywords:
      'gtu diploma old question papers pdf, gtu summer winter paper pdf, gtu diploma all branch semester papers',
    defaultH1Heading: 'GTU Diploma Old Question Papers',
    defaultH2Headings: [
      'How to Prepare Effectively with GTU Previous Year Question Papers',
      'Branch-Wise Semester 1 to Semester 6 Study Archive',
    ],
    defaultH3Headings: [
      'Summer and Winter Examination Session Organization',
      'Common Subjects Across Engineering Branches',
    ],
    defaultMainIntro: mainIntro,
    defaultDetailedContent: `${liveInventoryClause} Every branch hub breaks down Semesters 1 to 6 into active subjects labeled with their official GTU numeric codes so students can verify they are studying the right syllabus revision.\n\nSolving past GTU examination papers helps diploma students identify frequently tested theoretical concepts, numerical problem styles, diagram questions, and marks weightage across Summer and Winter exam cycles.`,
    defaultFaqs: [
      {
        question: 'How can I download GTU Diploma previous year question papers on DiplomaToppers?',
        answer:
          'Select your engineering branch from the directory above, choose your semester (1 to 6), open your subject code page, and click View Paper or Download PDF on any uploaded Summer or Winter examination session.',
      },
      {
        question: 'Are both Summer and Winter GTU examination papers available?',
        answer:
          'Yes. Subject pages separate GTU Summer Examination and GTU Winter Examination papers clearly so you can filter uploaded papers by session and year.',
      },
      {
        question: 'Do common Semester 1 and 2 subjects appear across multiple branches?',
        answer:
          'Yes. Shared GTU subjects such as Communication Skills in English, Applied Mathematics, and Basic Engineering courses are cross-linked across applicable Diploma branches.',
      },
    ],
    defaultImageAltText:
      'DiplomaToppers GTU Diploma previous year question papers directory across all branches and semesters',
    hasBreadcrumbs: false,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: true,
  };
}

export function buildStaticSeoDefaults(
  seed: StaticPageSeoSeed,
  siteUrl?: string,
  fallbackOrigin?: string
): SeoPageDescriptor {
  return {
    seoId: getSeoDocId('static', seed.id),
    pageType: 'static',
    pageReferenceId: seed.id,
    pageName: seed.name,
    pagePath: seed.path,
    defaultTitle: seed.seoTitle,
    defaultDescription: seed.metaDescription,
    defaultCanonical: buildCanonicalUrl(seed.path, siteUrl, fallbackOrigin),
    defaultFocusKeyword: seed.focusKeyword,
    defaultSecondaryKeywords: seed.secondaryKeywords,
    defaultH1Heading: seed.h1Heading,
    defaultH2Headings: seed.h2Headings,
    defaultH3Headings: seed.h3Headings,
    defaultMainIntro: seed.mainIntro,
    defaultDetailedContent: seed.detailedContent,
    defaultFaqs: seed.faqs,
    defaultImageAltText: seed.imageAltText,
    hasBreadcrumbs: false,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: true,
  };
}

export function buildBlogIndexSeoDefaults(
  siteUrl?: string,
  fallbackOrigin?: string,
  postCount = 0
): SeoPageDescriptor {
  const pagePath = '/blog';
  const countClause =
    postCount > 0
      ? `Browse ${postCount} published study guide${postCount === 1 ? '' : 's'} covering question paper analysis, marks distribution strategies, and subject preparation checklists.`
      : 'This hub organizes GTU Diploma exam preparation guides, subject revision checklists, and study strategy articles directly alongside downloadable branch and semester archives.';

  return {
    seoId: getSeoDocId('blog', 'index'),
    pageType: 'blog',
    pageReferenceId: 'index',
    pageName: 'GTU Study Blog & Exam Guides',
    pagePath,
    defaultTitle: 'GTU Diploma Study Guides & Exam Preparation Blog | DiplomaToppers',
    defaultDescription:
      'Read practical GTU Diploma Engineering study guides, previous year paper solving tips, semester checklists, and branch preparation articles on DiplomaToppers.',
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: 'GTU diploma exam preparation guide',
    defaultSecondaryKeywords:
      'gtu diploma study tips, gtu previous year paper strategy, gtu diploma blog',
    defaultH1Heading: 'GTU Diploma Study Guides & Exam Preparation Blog',
    defaultH2Headings: [
      'Practical Preparation Guides for GTU Diploma Students',
      'Connecting Study Articles with Question Paper Archives',
    ],
    defaultH3Headings: [
      'Semester-Wise Revision Checklists',
      'Solving Previous Papers Strategically',
    ],
    defaultMainIntro: `Explore focused GTU Diploma Engineering study articles, semester revision workflows, and previous year paper analysis tips designed for diploma students in Gujarat. ${countClause} Each article pairs practical study habits with direct links into branch, semester, and subject archives so learners can move seamlessly from exam strategy to timed practice using real Summer and Winter GTU examination papers without losing study momentum.`,
    defaultDetailedContent:
      'Our educational blog complements the DiplomaToppers question paper archive with actionable study techniques tailored to GTU Diploma Engineering students. Each article explains how to analyze previous Summer and Winter papers, prioritize repeated high-weightage concepts, and organize semester revision notes cleanly.\n\nUse the internal branch and subject links alongside each article to jump straight to official subject paper PDFs after reviewing a study method.',
    defaultFaqs: [
      {
        question: 'What topics are covered in the DiplomaToppers Blog?',
        answer:
          'Articles focus on GTU Diploma exam preparation strategies, how to study using previous year question papers, branch-specific subject guidance, and effective semester revision workflows.',
      },
      {
        question: 'Are blog guides linked to downloadable GTU question papers?',
        answer:
          'Yes. Published articles link directly to relevant engineering branches, semesters, and subject question paper archives on DiplomaToppers.',
      },
    ],
    defaultImageAltText: 'GTU Diploma Engineering study guides and exam preparation blog on DiplomaToppers',
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: true,
  };
}

export function buildBlogPostSeoDefaults(
  post: Pick<
    BlogPost,
    'id' | 'title' | 'slug' | 'excerpt' | 'content' | 'category' | 'coverImageAlt' | 'isActive' | 'updatedAt'
  >,
  siteUrl?: string,
  fallbackOrigin?: string
): SeoPageDescriptor {
  const cleanTitle = cleanTemplateValue(post.title) || 'GTU Diploma Study Guide';
  const cleanCategory = cleanTemplateValue(post.category) || 'Study Guide';
  const pagePath = `/blog/${post.slug}`;
  const cleanExcerpt = normalizeSingleLineText(post.excerpt);

  return {
    seoId: getSeoDocId('blog', post.id),
    pageType: 'blog',
    pageReferenceId: post.id,
    pageName: `Blog: ${cleanTitle}`,
    pagePath,
    defaultTitle: `${cleanTitle} | DiplomaToppers`,
    defaultDescription:
      cleanExcerpt.length >= 60
        ? cleanExcerpt.slice(0, 160)
        : `${cleanExcerpt} Practical ${cleanCategory} advice for GTU Diploma students on DiplomaToppers.`.slice(0, 160),
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: cleanTitle.toLowerCase().slice(0, 120),
    defaultSecondaryKeywords: `${cleanCategory.toLowerCase()}, gtu diploma study guide, gtu diploma previous year question papers`,
    defaultH1Heading: cleanTitle,
    defaultH2Headings: [
      `Key Takeaways: ${cleanCategory}`,
      'Recommended GTU Question Paper Practice Next Steps',
    ],
    defaultH3Headings: ['Applying This Method Before GTU Exams'],
    defaultMainIntro:
      cleanExcerpt ||
      `Read this ${cleanCategory} article on DiplomaToppers tailored for Gujarat Technological University (GTU) Diploma Engineering students.`,
    defaultDetailedContent: post.content.trim(),
    defaultFaqs: [
      {
        question: `How does this ${cleanCategory} guide help with GTU Diploma exams?`,
        answer:
          'Combine the study methods outlined in this article with previous Summer and Winter GTU question papers from your branch and subject archive to build real exam familiarity.',
      },
    ],
    defaultImageAltText:
      post.coverImageAlt?.trim() || `${cleanTitle} — DiplomaToppers GTU Diploma study guide`,
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: Boolean(post.isActive),
    entityUpdatedAt: post.updatedAt,
  };
}

export function buildBranchSeoDefaults(
  branch: Pick<Branch, 'id' | 'name' | 'code' | 'slug' | 'description' | 'isActive' | 'updatedAt'>,
  siteUrl?: string,
  fallbackOrigin?: string,
  context?: { semesters?: Semester[]; subjects?: Subject[]; papers?: Paper[] }
): SeoPageDescriptor {
  const pagePath = `/${branch.slug}`;
  const shortBranch = cleanBranchName(branch.name);
  const cleanCode = cleanTemplateValue(branch.code);
  const branchSemesters = (context?.semesters || []).filter((s) => s.branchId === branch.id);
  const branchSubjects = (context?.subjects || []).filter((s) => s.branchId === branch.id);
  const branchPapers = (context?.papers || []).filter((p) => p.branchId === branch.id);

  const sortedSemNums = branchSemesters
    .map((s) => s.semesterNumber)
    .sort((a, b) => a - b);
  const semSummary =
    sortedSemNums.length > 0 ? `Semesters ${sortedSemNums.join(', ')}` : 'Semesters 1 to 6';

  const subjectSample =
    branchSubjects.length > 0
      ? branchSubjects
          .slice(0, 5)
          .map((s) => formatSubjectWithCode(s.name, s.code))
          .join(', ')
      : '';

  const branchDescCustom = normalizeSingleLineText(branch.description);
  const inventoryClause =
    branchPapers.length > 0
      ? `Right now, this branch directory lists ${branchSubjects.length} active subject${branchSubjects.length === 1 ? '' : 's'}${subjectSample ? ` including ${subjectSample}` : ''} and ${branchPapers.length} published Summer and Winter question paper PDF${branchPapers.length === 1 ? '' : 's'}.`
      : branchSubjects.length > 0
      ? `This branch directory currently lists ${branchSubjects.length} active subject${branchSubjects.length === 1 ? '' : 's'}${subjectSample ? ` (${subjectSample})` : ''} across ${semSummary}; question paper PDFs will appear automatically as they are uploaded.`
      : `Semesters ${semSummary} are structured for GTU ${shortBranch} (Branch Code ${cleanCode}), with subject archives and exam PDFs displayed as they are published.`;

  const mainIntro = `${branchDescCustom ? `${branchDescCustom} ` : ''}Explore Gujarat Technological University (GTU) Diploma in ${shortBranch} (Branch Code ${cleanCode}) study archives across ${semSummary}. ${inventoryClause} Choose your current semester card below to inspect syllabus subject codes, filter Summer and Winter examination sessions, and open clean PDF papers built specifically for ${shortBranch} exam preparation.`;

  const defaultDescription =
    branchPapers.length > 0
      ? `Download ${branchPapers.length} GTU Diploma ${shortBranch} (Code ${cleanCode}) previous year question papers PDF across ${semSummary} on DiplomaToppers.`
      : `Browse GTU Diploma ${shortBranch} (Branch Code ${cleanCode}) across ${semSummary} for subject codes and previous year question papers PDF on DiplomaToppers.`;

  return {
    seoId: getSeoDocId('branch', branch.id),
    pageType: 'branch',
    pageReferenceId: branch.id,
    pageName: branch.name,
    pagePath,
    defaultTitle: `GTU Diploma ${shortBranch} Previous year papers PDF | All Branch & Semester`,
    defaultDescription: defaultDescription.slice(0, 160),
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: `GTU Diploma ${shortBranch} previous year question papers`,
    defaultSecondaryKeywords: `gtu diploma ${shortBranch.toLowerCase()} old papers, gtu branch code ${cleanCode} question papers, gtu diploma previous year question papers`,
    defaultH1Heading: `GTU Diploma ${shortBranch} Previous Year Question Papers`,
    defaultH2Headings: [
      `${shortBranch} (Code ${cleanCode}) Semester Directory`,
      `Exam Preparation Strategy for GTU ${shortBranch}`,
    ],
    defaultH3Headings: [
      `Navigating Branch Code ${cleanCode} Subjects`,
      'Comparing Summer and Winter Exam Sessions',
    ],
    defaultMainIntro: mainIntro,
    defaultDetailedContent: `GTU Diploma ${shortBranch} (Branch Code ${cleanCode}) organizes core theory and practical subjects across ${semSummary}. ${inventoryClause}\n\nTo prepare thoroughly for ${shortBranch} university examinations, open your target semester above, check the official GTU subject code, and practice both Summer and Winter question papers under realistic time limits.`,
    defaultFaqs: [
      {
        question: `Which semesters are organized under GTU Diploma ${shortBranch} (Code ${cleanCode})?`,
        answer: `${shortBranch} covers ${semSummary}. Open any semester card on this page to browse its subjects${branchPapers.length > 0 ? ' and uploaded PDF question papers' : ''}.`,
      },
      {
        question: `How many subjects and papers are currently active in ${shortBranch}?`,
        answer:
          branchPapers.length > 0
            ? `Currently ${branchSubjects.length} active subjects and ${branchPapers.length} question paper PDF${branchPapers.length === 1 ? '' : 's'} are published under GTU Branch Code ${cleanCode}.`
            : `Currently ${branchSubjects.length} active subject${branchSubjects.length === 1 ? '' : 's'} are configured under GTU Branch Code ${cleanCode}; question paper PDFs appear automatically once uploaded by administrators.`,
      },
    ],
    defaultImageAltText: `GTU Diploma ${shortBranch} Branch Code ${cleanCode} semester question papers PDF`,
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: Boolean(branch.isActive),
    entityUpdatedAt: branch.updatedAt,
  };
}

export function buildSemesterSeoDefaults(
  branch: Pick<Branch, 'id' | 'name' | 'code' | 'slug' | 'isActive'>,
  semester: Pick<Semester, 'id' | 'semesterNumber' | 'name' | 'isActive' | 'updatedAt'>,
  siteUrl?: string,
  fallbackOrigin?: string,
  context?: { subjects?: Subject[]; papers?: Paper[] }
): SeoPageDescriptor {
  const pagePath = `/${branch.slug}/semester-${semester.semesterNumber}`;
  const shortBranch = cleanBranchName(branch.name);
  const cleanCode = cleanTemplateValue(branch.code);
  const semNum = semester.semesterNumber;
  const semSubjects = (context?.subjects || []).filter(
    (s) => s.branchId === branch.id && s.semesterId === semester.id
  );
  const semPapers = (context?.papers || []).filter(
    (p) => p.branchId === branch.id && p.semesterId === semester.id
  );

  const subjectNamesText =
    semSubjects.length > 0
      ? semSubjects.slice(0, 6).map((s) => formatSubjectWithCode(s.name, s.code)).join(', ')
      : '';
  const sessionsText = summarizeRealSessions(semPapers);
  const stageFocus = describeSemesterStage(semNum);

  const inventoryClause =
    semPapers.length > 0
      ? `This Semester ${semNum} archive currently lists ${semSubjects.length} active subject${semSubjects.length === 1 ? '' : 's'} (${subjectNamesText}) with ${semPapers.length} uploaded GTU paper PDF${semPapers.length === 1 ? '' : 's'}${sessionsText ? ` spanning ${sessionsText}` : ''}.`
      : semSubjects.length > 0
      ? `There are currently ${semSubjects.length} active subject${semSubjects.length === 1 ? '' : 's'} cataloged here (${subjectNamesText}), with question paper PDFs appearing automatically as exam sessions are uploaded.`
      : `Subjects and Summer/Winter examination papers for ${shortBranch} Semester ${semNum} appear here automatically once added by administrators.`;

  const mainIntro = `Browse Gujarat Technological University (GTU) Diploma in ${shortBranch} (Branch Code ${cleanCode}) Semester ${semNum} resources focused on ${stageFocus}. ${inventoryClause} Use the subject cards on this page to verify exact GTU numeric subject codes, navigate between ${shortBranch} semesters, and review past paper patterns to build a well-paced Semester ${semNum} exam study schedule.`;

  const defaultDescription =
    semPapers.length > 0
      ? `Browse ${semSubjects.length} subjects and ${semPapers.length} GTU ${shortBranch} Semester ${semNum} previous year question papers PDF (${sessionsText || 'Summer & Winter'}) on DiplomaToppers.`
      : `Explore GTU Diploma ${shortBranch} (Code ${cleanCode}) Semester ${semNum} subject directory${subjectNamesText ? ` including ${semSubjects.slice(0, 2).map((s) => s.name).join(', ')}` : ''} on DiplomaToppers.`;

  return {
    seoId: getSeoDocId('semester', semester.id),
    pageType: 'semester',
    pageReferenceId: semester.id,
    pageName: `${branch.name} — ${semester.name}`,
    pagePath,
    defaultTitle: `GTU Diploma ${shortBranch} Semester ${semNum} Previous year papers PDF | All Branch & Semester`,
    defaultDescription: defaultDescription.slice(0, 160),
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: `GTU Diploma Sem ${semNum} ${shortBranch} previous year question papers`,
    defaultSecondaryKeywords: `gtu sem ${semNum} ${shortBranch.toLowerCase()} question papers, gtu branch ${cleanCode} semester ${semNum}, gtu diploma previous year question papers`,
    defaultH1Heading: `${shortBranch} Semester ${semNum} GTU Question Papers`,
    defaultH2Headings: [
      `Active Subjects in ${shortBranch} Semester ${semNum}`,
      `Preparing Effectively for Semester ${semNum} (${shortBranch}) Exams`,
    ],
    defaultH3Headings: [
      `GTU Branch Code ${cleanCode} — Semester ${semNum} Subject List`,
      'Reviewing Summer and Winter Paper Sets Together',
    ],
    defaultMainIntro: mainIntro,
    defaultDetailedContent: `${shortBranch} Semester ${semNum} focuses on ${stageFocus} under GTU Branch Code ${cleanCode}. ${inventoryClause}\n\nStudying across multiple subjects in Semester ${semNum} is easier when every subject code is grouped in one directory. Open any listed subject card above or switch across Semesters 1 to 6 using the navigation links below.`,
    defaultFaqs: [
      {
        question: `Which subjects are included in ${shortBranch} Semester ${semNum}?`,
        answer:
          semSubjects.length > 0
            ? `Currently ${semSubjects.length} active subject${semSubjects.length === 1 ? '' : 's'} are listed for ${shortBranch} Semester ${semNum}: ${semSubjects.map((s) => formatSubjectWithCode(s.name, s.code)).join(', ')}.`
            : `No active subjects have been added yet for ${shortBranch} Semester ${semNum}; newly published subjects appear here automatically.`,
      },
      {
        question: `Are question paper PDFs already available in ${shortBranch} Semester ${semNum}?`,
        answer:
          semPapers.length > 0
            ? `Yes. ${semPapers.length} verified question paper PDF${semPapers.length === 1 ? '' : 's'} (${sessionsText}) are currently available across the Semester ${semNum} subjects.`
            : `No question paper PDFs are uploaded for ${shortBranch} Semester ${semNum} yet. Open individual subjects to check updates or explore other active semesters of ${shortBranch}.`,
      },
    ],
    defaultImageAltText: `GTU Diploma ${shortBranch} Semester ${semNum} subject question papers PDF`,
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: Boolean(branch.isActive && semester.isActive),
    entityUpdatedAt: semester.updatedAt,
  };
}

export function buildSubjectSeoDefaults(
  branch: Pick<Branch, 'id' | 'name' | 'code' | 'slug' | 'isActive'>,
  semester: Pick<Semester, 'id' | 'semesterNumber' | 'name' | 'isActive'>,
  subject: Pick<Subject, 'id' | 'name' | 'code' | 'slug' | 'description' | 'isActive' | 'updatedAt'>,
  siteUrl?: string,
  fallbackOrigin?: string,
  context?: { papers?: Paper[]; branchSubjects?: Subject[] }
): SeoPageDescriptor {
  const pagePath = `/${branch.slug}/semester-${semester.semesterNumber}/${subject.slug}`;
  const shortBranch = cleanBranchName(branch.name);
  const cleanCode = cleanTemplateValue(subject.code);
  const cleanSubjectName = cleanTemplateValue(subject.name) || 'GTU Subject';
  const subjLabel = formatSubjectWithCode(cleanSubjectName, cleanCode);
  const subjPapers = (context?.papers || []).filter((p) => p.subjectId === subject.id);
  const sessionsText = summarizeRealSessions(subjPapers);

  const duplicateNameInBranch =
    (context?.branchSubjects || []).filter(
      (s) =>
        s.branchId === branch.id &&
        cleanTemplateValue(s.name).toLowerCase() === cleanSubjectName.toLowerCase()
    ).length > 1;
  const titleSubjectSegment = duplicateNameInBranch
    ? `${cleanSubjectName} (${cleanCode}) Sem ${semester.semesterNumber}`
    : cleanSubjectName;

  const customSubjDesc = normalizeSingleLineText(subject.description);

  const availabilityClause =
    subjPapers.length > 0
      ? `There are currently ${subjPapers.length} uploaded GTU PDF question paper${subjPapers.length === 1 ? '' : 's'} (${sessionsText}) ready to view online or download directly.`
      : `There are currently 0 uploaded PDF question papers for ${subjLabel} in ${shortBranch} Semester ${semester.semesterNumber}; new Summer and Winter PDFs appear here automatically as administrators upload them.`;

  const mainIntro = `${customSubjDesc ? `${customSubjDesc} ` : ''}Find Gujarat Technological University (GTU) ${subjLabel} study archive details for Diploma in ${shortBranch}, Semester ${semester.semesterNumber}. ${availabilityClause} Using past Summer and Winter papers for subject code ${cleanCode} helps students recognize unit-wise marks allocation, important derivations, short conceptual questions, and practical numerical patterns tested by GTU across recent diploma examination cycles.`;

  const defaultDescription =
    subjPapers.length > 0
      ? `Download ${subjPapers.length} GTU ${subjLabel} (${sessionsText}) question paper PDFs for Diploma ${shortBranch} Semester ${semester.semesterNumber}.`
      : `GTU ${subjLabel} archive for Diploma ${shortBranch} Semester ${semester.semesterNumber}: subject code details, related ${shortBranch} courses, and upcoming Summer/Winter papers.`;

  const detailedStudyParagraph =
    subjPapers.length > 0
      ? `Practicing across all ${subjPapers.length} available session${subjPapers.length === 1 ? '' : 's'} (${sessionsText}) for ${subjLabel} in ${shortBranch} lets you compare how questions shift between Summer and Winter GTU examinations. Use the session filter tabs and year dropdown above to narrow papers or open any individual paper page.`
      : `While no PDF question papers are uploaded for ${subjLabel} (${shortBranch} Semester ${semester.semesterNumber}) right now, you can inspect related Semester ${semester.semesterNumber} ${shortBranch} subjects below or check whether common code ${cleanCode} has shared resources in other engineering branches.`;

  return {
    seoId: getSeoDocId('subject', subject.id),
    pageType: 'subject',
    pageReferenceId: subject.id,
    pageName: subjLabel,
    pagePath,
    defaultTitle: `GTU Diploma ${shortBranch} ${titleSubjectSegment} Previous year papers PDF | All Branch & Semester`,
    defaultDescription: defaultDescription.slice(0, 160),
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: `GTU diploma sem ${semester.semesterNumber} ${shortBranch} ${cleanSubjectName} previous year question papers`,
    defaultSecondaryKeywords: `gtu diploma previous year question papers, ${cleanCode} question paper pdf, ${cleanSubjectName.toLowerCase()} ${shortBranch.toLowerCase()} gtu paper`,
    defaultH1Heading: `${subjLabel} — ${shortBranch} Sem ${semester.semesterNumber} GTU Papers`,
    defaultH2Headings: [
      `GTU Exam Papers for ${subjLabel} (${shortBranch})`,
      `How to Revise ${cleanSubjectName} for GTU Semester ${semester.semesterNumber}`,
    ],
    defaultH3Headings: [
      'Filtering Summer and Winter Sessions by Year',
      `Cross-Branch & Related Semester ${semester.semesterNumber} Subjects`,
    ],
    defaultMainIntro: mainIntro,
    defaultDetailedContent: `${subjLabel} belongs to the ${shortBranch} Semester ${semester.semesterNumber} curriculum. ${availabilityClause}\n\n${detailedStudyParagraph}`,
    defaultFaqs: [
      {
        question: `What is the GTU subject code for ${cleanSubjectName} in ${shortBranch} Semester ${semester.semesterNumber}?`,
        answer: `In Diploma ${shortBranch} Semester ${semester.semesterNumber}, ${cleanSubjectName} is indexed under official GTU Subject Code ${cleanCode}.`,
      },
      {
        question: `Which exam sessions are currently available for ${subjLabel} in ${shortBranch}?`,
        answer:
          subjPapers.length > 0
            ? `Currently ${subjPapers.length} paper PDF${subjPapers.length === 1 ? '' : 's'} are uploaded for ${shortBranch}: ${sessionsText}.`
            : `No Summer or Winter PDF papers have been uploaded yet for ${subjLabel} in ${shortBranch}. New uploads appear immediately once published.`,
      },
    ],
    defaultImageAltText: `GTU ${subjLabel} ${shortBranch} Semester ${semester.semesterNumber} question papers PDF`,
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: Boolean(branch.isActive && semester.isActive && subject.isActive),
    entityUpdatedAt: subject.updatedAt,
  };
}

export function buildPaperSeoDefaults(
  branch: Pick<Branch, 'id' | 'name' | 'code' | 'slug' | 'isActive'>,
  semester: Pick<Semester, 'id' | 'semesterNumber' | 'name' | 'isActive'>,
  subject: Pick<Subject, 'id' | 'name' | 'code' | 'slug' | 'isActive'>,
  paper: Pick<Paper, 'id' | 'title' | 'examSession' | 'examYear' | 'slug' | 'isActive' | 'updatedAt'> & {
    fileSize?: number;
  },
  siteUrl?: string,
  fallbackOrigin?: string
): SeoPageDescriptor {
  const pagePath = `/${branch.slug}/semester-${semester.semesterNumber}/${subject.slug}/${paper.slug}`;
  const shortBranch = cleanBranchName(branch.name);
  const cleanCode = cleanTemplateValue(subject.code);
  const cleanSubjectName = cleanTemplateValue(subject.name) || 'GTU Subject';
  const subjLabel = formatSubjectWithCode(cleanSubjectName, cleanCode);
  const sessionYear = `${paper.examSession} ${paper.examYear}`;

  const mainIntro = `View online or download the authentic GTU ${subjLabel} ${sessionYear} question paper PDF for Diploma in ${shortBranch}, Semester ${semester.semesterNumber}. Practicing this ${sessionYear} examination paper helps ${shortBranch} students check real GTU question phrasing, compulsory vs optional section structure, diagram prompts, and marks weightage for subject code ${cleanCode}. Open the PDF directly in your browser using View PDF or save a clean offline copy via Download PDF for timed Semester ${semester.semesterNumber} exam revision.`;

  return {
    seoId: getSeoDocId('paper', paper.id),
    pageType: 'paper',
    pageReferenceId: paper.id,
    pageName: `${cleanSubjectName} (${shortBranch}) — ${sessionYear}`,
    pagePath,
    defaultTitle: `GTU Diploma ${shortBranch} ${cleanSubjectName} ${sessionYear} Previous year papers PDF | All Branch & Semester`,
    defaultDescription: `Download the GTU ${subjLabel} ${sessionYear} question paper PDF for Diploma ${shortBranch} Semester ${semester.semesterNumber} on DiplomaToppers.`.slice(0, 160),
    defaultCanonical: buildCanonicalUrl(pagePath, siteUrl, fallbackOrigin),
    defaultFocusKeyword: `GTU ${cleanSubjectName} ${sessionYear} ${shortBranch} question paper PDF`,
    defaultSecondaryKeywords: `gtu diploma previous year question papers, ${cleanCode} ${paper.examSession.toLowerCase()} ${paper.examYear}, ${shortBranch.toLowerCase()} sem ${semester.semesterNumber} paper`,
    defaultH1Heading: `${subjLabel} — GTU ${sessionYear} (${shortBranch}) Question Paper`,
    defaultH2Headings: [
      `${sessionYear} Paper Details: ${subjLabel} (${shortBranch})`,
      `Exam Practice Guide for GTU Code ${cleanCode}`,
    ],
    defaultH3Headings: [
      `Viewing & Downloading the ${sessionYear} PDF`,
      `Comparing Other Exam Years in ${shortBranch} Semester ${semester.semesterNumber}`,
    ],
    defaultMainIntro: mainIntro,
    defaultDetailedContent: `This dedicated paper page provides direct access to the GTU ${sessionYear} Diploma Engineering examination PDF for ${subjLabel} in ${shortBranch}, Semester ${semester.semesterNumber}.\n\nFor best exam readiness, solve the ${sessionYear} paper within the full GTU exam duration before reviewing your textbook solutions, then compare question frequency with earlier Summer and Winter ${cleanSubjectName} papers linked below.`,
    defaultFaqs: [
      {
        question: `How do I download the GTU ${cleanSubjectName} ${sessionYear} (${shortBranch}) paper PDF?`,
        answer: `Click Download PDF on this page to save the GTU-${cleanCode}-${paper.examSession}-${paper.examYear} question paper directly, or click View PDF to read it inside your browser.`,
      },
      {
        question: `Which branch and semester does this ${sessionYear} ${cleanSubjectName} paper belong to?`,
        answer: `This paper is filed under GTU Diploma ${shortBranch}, Semester ${semester.semesterNumber}, Subject Code ${cleanCode}. You can also check the main ${cleanSubjectName} subject archive for other exam sessions.`,
      },
    ],
    defaultImageAltText: `GTU ${subjLabel} ${sessionYear} ${shortBranch} Semester ${semester.semesterNumber} question paper PDF`,
    hasBreadcrumbs: true,
    hasStructuredData: true,
    hasInternalLinks: true,
    isPublished: Boolean(branch.isActive && semester.isActive && subject.isActive && paper.isActive),
    entityUpdatedAt: paper.updatedAt,
  };
}

export function collectCatalogPageDescriptors(params: {
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  papers: Paper[];
  blogs?: BlogPost[];
  siteUrl?: string;
  fallbackOrigin?: string;
  siteDescription?: string;
}): SeoPageDescriptor[] {
  const {
    branches,
    semesters,
    subjects,
    papers,
    blogs = [],
    siteUrl,
    fallbackOrigin,
    siteDescription,
  } = params;
  const descriptors: SeoPageDescriptor[] = [];

  descriptors.push(
    buildHomeSeoDefaults(siteUrl, fallbackOrigin, siteDescription, {
      branchCount: branches.length,
      subjectCount: subjects.length,
      paperCount: papers.length,
      branchNames: branches.map((b) => cleanBranchName(b.name)),
    })
  );

  descriptors.push(
    buildBlogIndexSeoDefaults(siteUrl, fallbackOrigin, blogs.filter((b) => b.isActive).length)
  );

  for (const seed of STATIC_PUBLIC_PAGES) {
    descriptors.push(buildStaticSeoDefaults(seed, siteUrl, fallbackOrigin));
  }

  const branchById = new Map(branches.map((b) => [b.id, b]));
  const semById = new Map(semesters.map((s) => [s.id, s]));
  const subjById = new Map(subjects.map((s) => [s.id, s]));

  for (const b of branches) {
    descriptors.push(
      buildBranchSeoDefaults(b, siteUrl, fallbackOrigin, { semesters, subjects, papers })
    );
  }

  for (const sem of semesters) {
    const b = branchById.get(sem.branchId);
    if (!b) continue;
    descriptors.push(
      buildSemesterSeoDefaults(b, sem, siteUrl, fallbackOrigin, { subjects, papers })
    );
  }

  for (const subj of subjects) {
    const b = branchById.get(subj.branchId);
    const sem = semById.get(subj.semesterId);
    if (!b || !sem) continue;
    descriptors.push(
      buildSubjectSeoDefaults(b, sem, subj, siteUrl, fallbackOrigin, {
        papers,
        branchSubjects: subjects,
      })
    );
  }

  for (const pap of papers) {
    const subj = subjById.get(pap.subjectId);
    const b = branchById.get(pap.branchId);
    const sem = semById.get(pap.semesterId);
    if (!subj || !b || !sem) continue;
    descriptors.push(buildPaperSeoDefaults(b, sem, subj, pap, siteUrl, fallbackOrigin));
  }

  for (const post of blogs) {
    descriptors.push(buildBlogPostSeoDefaults(post, siteUrl, fallbackOrigin));
  }

  return descriptors;
}

export function mergeDescriptorWithSeo(
  descriptor: SeoPageDescriptor,
  stored?: Partial<SeoMetadata>
): SeoMetadata {
  const s = stored || {};
  const isCustom = Boolean(s.isCustomized);

  // Honor any saved SEO Title in Firestore verbatim (whether manually customized or previously saved)
  // without inventing or rewriting titles. Non-customized content/descriptions still fall back cleanly
  // when not customized.
  if (!isCustom) {
    const savedTitle = normalizeSingleLineText(s.seoTitle);
    const effectiveTitle = savedTitle || descriptor.defaultTitle;
    const savedOgTitle = normalizeSingleLineText(s.ogTitle);
    const effectiveOgTitle = savedOgTitle || effectiveTitle;
    const effectiveDesc = descriptor.defaultDescription;
    const effectiveRobotsIndex = !descriptor.isPublished
      ? false
      : typeof s.robotsIndex === 'boolean'
      ? s.robotsIndex
      : true;
    const effectiveRobotsFollow = !descriptor.isPublished
      ? false
      : typeof s.robotsFollow === 'boolean'
      ? s.robotsFollow
      : true;

    return {
      id: descriptor.seoId,
      pageType: descriptor.pageType,
      pageReferenceId: descriptor.pageReferenceId,
      pageName: descriptor.pageName,
      pagePath: descriptor.pagePath,
      focusKeyword: descriptor.defaultFocusKeyword,
      secondaryKeywords: descriptor.defaultSecondaryKeywords,
      seoTitle: effectiveTitle,
      metaDescription: effectiveDesc,
      h1Heading: descriptor.defaultH1Heading,
      h2Headings: descriptor.defaultH2Headings,
      h3Headings: descriptor.defaultH3Headings,
      mainIntro: descriptor.defaultMainIntro,
      detailedContent: descriptor.defaultDetailedContent,
      faqs: descriptor.defaultFaqs,
      imageAltText: descriptor.defaultImageAltText,
      canonicalUrl: descriptor.defaultCanonical,
      ogTitle: effectiveOgTitle,
      ogDescription: effectiveDesc,
      ogImageUrl: typeof s.ogImageUrl === 'string' ? s.ogImageUrl.trim() : '',
      robotsIndex: effectiveRobotsIndex,
      robotsFollow: effectiveRobotsFollow,
      isCustomized: false,
      updatedAt: s.updatedAt || descriptor.entityUpdatedAt,
    };
  }

  const faqs =
    Array.isArray(s.faqs) && s.faqs.length > 0
      ? s.faqs.filter((f) => f && (f.question || f.answer))
      : descriptor.defaultFaqs;
  const h2Headings =
    Array.isArray(s.h2Headings) && s.h2Headings.length > 0
      ? s.h2Headings.filter(Boolean)
      : descriptor.defaultH2Headings;
  const h3Headings =
    Array.isArray(s.h3Headings) && s.h3Headings.length > 0
      ? s.h3Headings.filter(Boolean)
      : descriptor.defaultH3Headings;

  const customTitle = normalizeSingleLineText(s.seoTitle) || descriptor.defaultTitle;
  const customDesc = normalizeSingleLineText(s.metaDescription) || descriptor.defaultDescription;
  const customCanonical =
    s.canonicalUrl?.trim() && normalizeHttpOrigin(s.canonicalUrl.trim())
      ? s.canonicalUrl.trim()
      : descriptor.defaultCanonical;
  const effectiveRobotsIndex = !descriptor.isPublished
    ? false
    : typeof s.robotsIndex === 'boolean'
    ? s.robotsIndex
    : true;
  const effectiveRobotsFollow = !descriptor.isPublished
    ? false
    : typeof s.robotsFollow === 'boolean'
    ? s.robotsFollow
    : true;

  return {
    id: descriptor.seoId,
    pageType: descriptor.pageType,
    pageReferenceId: descriptor.pageReferenceId,
    pageName: descriptor.pageName,
    pagePath: descriptor.pagePath,
    focusKeyword: s.focusKeyword?.trim() || descriptor.defaultFocusKeyword,
    secondaryKeywords: s.secondaryKeywords?.trim() || descriptor.defaultSecondaryKeywords,
    seoTitle: customTitle,
    metaDescription: customDesc,
    h1Heading: s.h1Heading?.trim() || descriptor.defaultH1Heading,
    h2Headings,
    h3Headings,
    mainIntro: s.mainIntro?.trim() || descriptor.defaultMainIntro,
    detailedContent: s.detailedContent?.trim() || descriptor.defaultDetailedContent,
    faqs,
    imageAltText: s.imageAltText?.trim() || descriptor.defaultImageAltText,
    canonicalUrl: customCanonical,
    ogTitle: normalizeSingleLineText(s.ogTitle) || customTitle,
    ogDescription: normalizeSingleLineText(s.ogDescription) || customDesc,
    ogImageUrl: s.ogImageUrl?.trim() || '',
    robotsIndex: effectiveRobotsIndex,
    robotsFollow: effectiveRobotsFollow,
    isCustomized: true,
    updatedAt: s.updatedAt || descriptor.entityUpdatedAt,
  };
}
