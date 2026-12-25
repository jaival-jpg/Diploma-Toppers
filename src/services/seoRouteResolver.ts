import type {
  BlogPost,
  Branch,
  Paper,
  Semester,
  SeoFaqItem,
  SeoMetadata,
  Subject,
  WebsiteSettingsMap,
} from '../types/academic';
import {
  buildBlogIndexSeoDefaults,
  buildBlogPostSeoDefaults,
  buildBranchSeoDefaults,
  buildHomeSeoDefaults,
  buildPaperSeoDefaults,
  buildSemesterSeoDefaults,
  buildStaticSeoDefaults,
  buildSubjectSeoDefaults,
  cleanBranchName,
  mergeDescriptorWithSeo,
  normalizeHttpOrigin,
  normalizePagePath,
  normalizeSingleLineText,
  STATIC_PUBLIC_PAGES,
  type SeoPageDescriptor,
} from './seoDefaults';

export interface ResolvedSsrRouteSeo {
  title: string;
  description: string;
  keywords: string;
  h1Heading: string;
  h2Headings: string[];
  h3Headings: string[];
  mainIntro: string;
  detailedContent: string;
  faqs: SeoFaqItem[];
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  ogType: 'website' | 'article';
  canonical: string;
  robots: string;
  noindex: boolean;
  isNotFound: boolean;
  googleVerification: string;
  jsonLd: Array<Record<string, unknown>>;
  ssrFallbackHtml: string;
}

export function sanitizeVerificationToken(raw?: unknown): string {
  if (!raw || typeof raw !== 'string') return '';
  let token = raw.trim();
  const metaMatch = token.match(/content=["']([^"']+)["']/i);
  if (metaMatch?.[1]) token = metaMatch[1].trim();
  if (!token || !/^[a-zA-Z0-9_-]{8,128}$/.test(token)) return '';
  return token;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function combineKeywords(focus?: string, secondary?: string): string {
  const parts = [focus, secondary]
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .flatMap((s) => s.split(','))
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const p of parts) {
    const lower = p.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      unique.push(p);
    }
  }
  return unique.join(', ');
}

function buildSsrRelatedLinksHtml(params: {
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  papers: Paper[];
  blogs: BlogPost[];
  currentBranch?: Branch;
  currentSemester?: Semester;
  currentSubject?: Subject;
  currentPaper?: Paper;
}): string {
  const {
    branches,
    semesters,
    subjects,
    papers,
    blogs,
    currentBranch,
    currentSemester,
    currentSubject,
    currentPaper,
  } = params;

  const branchById = new Map(branches.map((b) => [b.id, b]));
  const semById = new Map(semesters.map((s) => [s.id, s]));
  const subjById = new Map(subjects.map((s) => [s.id, s]));

  const branchLinks = branches
    .map((b) => `<li><a href="/${escapeHtml(b.slug)}">${escapeHtml(b.name)}</a></li>`)
    .join('');

  const subjectLinks: string[] = [];
  const seenSubj = new Set<string>();
  const addSubjLink = (s: Subject) => {
    const br = branchById.get(s.branchId);
    const sem = semById.get(s.semesterId);
    if (!br || !sem) return;
    const href = `/${br.slug}/semester-${sem.semesterNumber}/${s.slug}`;
    if (seenSubj.has(href)) return;
    seenSubj.add(href);
    subjectLinks.push(
      `<li><a href="${escapeHtml(href)}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</a></li>`
    );
  };

  if (currentSubject) {
    const code = currentSubject.code.toUpperCase();
    for (const s of subjects) {
      if (s.id !== currentSubject.id && s.code.toUpperCase() === code) addSubjLink(s);
    }
  }
  if (currentBranch && currentSemester) {
    for (const s of subjects) {
      if (
        s.branchId === currentBranch.id &&
        s.semesterId === currentSemester.id &&
        s.id !== (currentSubject?.id || '')
      ) {
        addSubjLink(s);
      }
    }
  }
  for (const s of subjects) {
    if (subjectLinks.length >= 10) break;
    if (s.id !== (currentSubject?.id || '')) addSubjLink(s);
  }

  const paperLinks: string[] = [];
  const seenPaper = new Set<string>();
  const addPaperLink = (p: Paper) => {
    if (currentPaper && p.id === currentPaper.id) return;
    const br = branchById.get(p.branchId);
    const sem = semById.get(p.semesterId);
    const subj = subjById.get(p.subjectId);
    if (!br || !sem || !subj) return;
    const href = `/${br.slug}/semester-${sem.semesterNumber}/${subj.slug}/${p.slug}`;
    if (seenPaper.has(href)) return;
    seenPaper.add(href);
    paperLinks.push(`<li><a href="${escapeHtml(href)}">${escapeHtml(p.title)}</a></li>`);
  };

  if (currentSubject) {
    for (const p of papers) {
      if (p.subjectId === currentSubject.id) addPaperLink(p);
    }
  }
  for (const p of papers) {
    if (paperLinks.length >= 10) break;
    addPaperLink(p);
  }

  const recentBlogLinks = blogs
    .slice(0, 2)
    .map((post) => `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></li>`)
    .join('');

  const siteLinks = [
    '<li><a href="/">Home</a></li>',
    '<li><a href="/blog">Study Blog</a></li>',
    recentBlogLinks,
    '<li><a href="/about">About Us</a></li>',
    '<li><a href="/contact">Contact Us</a></li>',
    '<li><a href="/privacy-policy">Privacy Policy</a></li>',
    '<li><a href="/terms-and-conditions">Terms &amp; Conditions</a></li>',
    '<li><a href="/disclaimer">Academic Disclaimer</a></li>',
    '<li><a href="/sitemap.xml">XML Sitemap</a></li>',
  ].join('');

  return `<nav aria-label="Related Content and Internal Links"><h2>Related Content &amp; Internal Links</h2><ul>${branchLinks}</ul>${subjectLinks.length ? `<ul>${subjectLinks.join('')}</ul>` : ''}${paperLinks.length ? `<ul>${paperLinks.join('')}</ul>` : ''}<ul>${siteLinks}</ul></nav>`;
}

function buildSsrRichContentHtml(params: {
  h2Headings: string[];
  h3Headings: string[];
  detailedContent: string;
  faqs: SeoFaqItem[];
}): string {
  const { h2Headings, h3Headings, detailedContent, faqs } = params;
  const parts: string[] = [];

  const paragraphs = detailedContent
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (h2Headings.length > 0 || paragraphs.length > 0 || h3Headings.length > 0) {
    parts.push('<section>');
    if (h2Headings.length > 0) {
      h2Headings.forEach((h2, idx) => {
        parts.push(`<h2>${escapeHtml(h2)}</h2>`);
        if (paragraphs[idx]) parts.push(`<p>${escapeHtml(paragraphs[idx])}</p>`);
        if (h3Headings[idx]) parts.push(`<h3>${escapeHtml(h3Headings[idx])}</h3>`);
      });
    }
    paragraphs.slice(h2Headings.length).forEach((para, idx) => {
      const h3 = h3Headings[h2Headings.length + idx];
      if (h3) parts.push(`<h3>${escapeHtml(h3)}</h3>`);
      parts.push(`<p>${escapeHtml(para)}</p>`);
    });
    parts.push('</section>');
  }

  if (faqs.length > 0) {
    parts.push('<section><h2>Frequently Asked Questions</h2><dl>');
    for (const faq of faqs) {
      parts.push(`<dt>${escapeHtml(faq.question)}</dt><dd>${escapeHtml(faq.answer)}</dd>`);
    }
    parts.push('</dl></section>');
  }

  return parts.join('');
}

export function resolveRouteSeoFromData(params: {
  pathname: string;
  origin: string;
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  papers: Paper[];
  blogs: BlogPost[];
  settings: WebsiteSettingsMap;
  seoList: SeoMetadata[];
  googleEnvToken?: string;
  siteUrlEnv?: string;
  dataLoadFailed?: boolean;
}): ResolvedSsrRouteSeo {
  const {
    pathname,
    origin,
    branches,
    semesters,
    subjects,
    papers,
    blogs,
    settings,
    seoList,
    googleEnvToken,
    siteUrlEnv,
    dataLoadFailed = false,
  } = params;

  let decodedPathname = pathname || '/';
  try {
    decodedPathname = decodeURIComponent(decodedPathname);
  } catch {
    // Keep original pathname if percent-encoding is malformed
  }
  const cleanPath = normalizePagePath(decodedPathname);
  const effectiveOrigin =
    normalizeHttpOrigin(settings.siteUrl) || normalizeHttpOrigin(siteUrlEnv) || origin;
  const googleVerification = sanitizeVerificationToken(
    settings.googleVerification?.trim() || googleEnvToken
  );

  if (cleanPath.startsWith('/admin')) {
    return {
      title: 'Admin Portal | DiplomaToppers',
      description: 'Administrator authentication and academic content management for DiplomaToppers.',
      keywords: '',
      h1Heading: 'Admin Portal | DiplomaToppers',
      h2Headings: [],
      h3Headings: [],
      mainIntro: 'Administrator authentication and academic content management.',
      detailedContent: '',
      faqs: [],
      ogTitle: 'Admin Portal | DiplomaToppers',
      ogDescription: 'Administrator authentication and academic content management for DiplomaToppers.',
      ogImageUrl: '',
      ogType: 'website',
      canonical: `${effectiveOrigin}${cleanPath}`,
      robots: 'noindex, nofollow',
      noindex: true,
      isNotFound: false,
      googleVerification: '',
      jsonLd: [],
      ssrFallbackHtml: '<h1>Admin Portal | DiplomaToppers</h1>',
    };
  }

  const seoById = new Map<string, SeoMetadata>();
  const seoByPath = new Map<string, SeoMetadata>();
  for (const item of seoList) {
    if (item.id) seoById.set(item.id, item);
    if (item.pagePath) {
      seoByPath.set(normalizePagePath(item.pagePath), item);
    }
  }

  const findStoredSeo = (descriptor: SeoPageDescriptor): SeoMetadata | undefined =>
    seoById.get(descriptor.seoId) || seoByPath.get(normalizePagePath(descriptor.pagePath));

  const baseSchemas = (): Array<Record<string, unknown>> => [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: settings.siteTitle?.trim() || 'DiplomaToppers',
      url: effectiveOrigin,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: settings.siteTitle?.trim() || 'DiplomaToppers',
      url: effectiveOrigin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${effectiveOrigin}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  const finalize = (opts: {
    descriptor: SeoPageDescriptor;
    ogType?: 'website' | 'article';
    ssrCoreLinksHtml: string;
    extraSchemas?: Array<Record<string, unknown>>;
    fallbackImage?: string;
    overrideIntro?: string;
  }): ResolvedSsrRouteSeo => {
    const stored = findStoredSeo(opts.descriptor);
    const resolved = mergeDescriptorWithSeo(opts.descriptor, stored);
    const title = normalizeSingleLineText(resolved.seoTitle);
    const description = normalizeSingleLineText(resolved.metaDescription);
    const ogTitle = normalizeSingleLineText(resolved.ogTitle) || title;
    const ogDescription = normalizeSingleLineText(resolved.ogDescription) || description;
    const ogImageUrl = resolved.ogImageUrl || opts.fallbackImage || '';
    const canonical =
      normalizeHttpOrigin(resolved.canonicalUrl) ? resolved.canonicalUrl : opts.descriptor.defaultCanonical;
    const noindex = !opts.descriptor.isPublished || !resolved.robotsIndex;
    const robots = `${noindex ? 'noindex' : 'index'}, ${
      !opts.descriptor.isPublished || !resolved.robotsFollow ? 'nofollow' : 'follow'
    }`;
    const keywords = noindex
      ? ''
      : combineKeywords(resolved.focusKeyword, resolved.secondaryKeywords);

    const jsonLd: Array<Record<string, unknown>> = [...baseSchemas(), ...(opts.extraSchemas || [])];
    const validFaqs = resolved.faqs.filter((f) => f.question?.trim() && f.answer?.trim());
    if (validFaqs.length > 0 && !noindex) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: validFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question.trim(),
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer.trim(),
          },
        })),
      });
    }

    const intro = opts.overrideIntro ?? resolved.mainIntro ?? description;
    const richBodyHtml = buildSsrRichContentHtml({
      h2Headings: resolved.h2Headings,
      h3Headings: resolved.h3Headings,
      detailedContent: resolved.detailedContent,
      faqs: validFaqs,
    });

    return {
      title,
      description,
      keywords,
      h1Heading: resolved.h1Heading,
      h2Headings: resolved.h2Headings,
      h3Headings: resolved.h3Headings,
      mainIntro: intro,
      detailedContent: resolved.detailedContent,
      faqs: validFaqs,
      ogTitle,
      ogDescription,
      ogImageUrl,
      ogType: opts.ogType || 'website',
      canonical,
      robots,
      noindex,
      isNotFound: false,
      googleVerification,
      jsonLd,
      ssrFallbackHtml: `<h1>${escapeHtml(resolved.h1Heading || title)}</h1><p>${escapeHtml(intro)}</p>${opts.ssrCoreLinksHtml}${richBodyHtml}`,
    };
  };

  const notFoundResult = (transientFailure = false): ResolvedSsrRouteSeo => {
    const title = 'Page Not Found | DiplomaToppers';
    const description = 'The requested GTU Diploma page or question paper could not be found.';
    const canonical = `${effectiveOrigin}${cleanPath === '/' ? '/' : cleanPath}`;
    return {
      title,
      description,
      keywords: '',
      h1Heading: 'Page Not Found',
      h2Headings: [],
      h3Headings: [],
      mainIntro: description,
      detailedContent: '',
      faqs: [],
      ogTitle: title,
      ogDescription: description,
      ogImageUrl: '',
      ogType: 'website',
      canonical,
      robots: 'noindex, nofollow',
      noindex: true,
      isNotFound: !transientFailure,
      googleVerification,
      jsonLd: baseSchemas(),
      ssrFallbackHtml: `<h1>Page Not Found</h1><p>${escapeHtml(description)}</p><p><a href="/">Return to Homepage</a></p>`,
    };
  };

  // 1. Homepage
  if (cleanPath === '/') {
    const descriptor = buildHomeSeoDefaults(
      settings.siteUrl,
      effectiveOrigin,
      settings.siteDescription,
      {
        branchCount: branches.length,
        subjectCount: subjects.length,
        paperCount: papers.length,
        branchNames: branches.map((b) => cleanBranchName(b.name)),
      }
    );
    const branchLinks = branches
      .map(
        (b) =>
          `<li><a href="/${escapeHtml(b.slug)}">${escapeHtml(b.name)} (Code ${escapeHtml(b.code)})</a></li>`
      )
      .join('');
    return finalize({
      descriptor,
      ssrCoreLinksHtml: `<ul>${branchLinks}</ul>${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
      })}`,
    });
  }

  // 2. Static Pages
  const staticSeed = STATIC_PUBLIC_PAGES.find((s) => s.path === cleanPath);
  if (staticSeed) {
    const descriptor = buildStaticSeoDefaults(staticSeed, settings.siteUrl, effectiveOrigin);
    let overrideIntro: string | undefined;
    if (staticSeed.id === 'about' && settings.aboutContent?.trim()) {
      overrideIntro = settings.aboutContent.trim();
    } else if (staticSeed.id === 'contact') {
      const contactEmail = settings.contactEmail?.trim() || 'support@diplomatoppers.in';
      const stored = findStoredSeo(descriptor);
      const resolved = mergeDescriptorWithSeo(descriptor, stored);
      overrideIntro = `${resolved.mainIntro} Direct editorial email: ${contactEmail}.`;
    }
    return finalize({
      descriptor,
      overrideIntro,
      ssrCoreLinksHtml: buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
      }),
    });
  }

  // 3. Blog Index
  if (cleanPath === '/blog') {
    const descriptor = buildBlogIndexSeoDefaults(
      settings.siteUrl,
      effectiveOrigin,
      blogs.length
    );
    const blogLinks = blogs
      .map(
        (post) =>
          `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a> — ${escapeHtml(post.excerpt || '')}</li>`
      )
      .join('');
    return finalize({
      descriptor,
      ssrCoreLinksHtml: `<ul>${blogLinks}</ul>${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
      })}`,
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${effectiveOrigin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${effectiveOrigin}/blog` },
          ],
        },
      ],
    });
  }

  const segments = cleanPath.split('/').filter(Boolean);

  // 4. Individual Blog Post
  if (segments[0] === 'blog' && segments.length === 2) {
    const post = blogs.find((p) => p.slug === segments[1]);
    if (!post) {
      return notFoundResult(dataLoadFailed && blogs.length === 0);
    }

    const descriptor = buildBlogPostSeoDefaults(post, settings.siteUrl, effectiveOrigin);
    const relatedBranch = post.relatedBranchId
      ? branches.find((b) => b.id === post.relatedBranchId)
      : undefined;
    const branchCta = relatedBranch
      ? `<p><a href="/${escapeHtml(relatedBranch.slug)}">Browse ${escapeHtml(relatedBranch.name)} Question Papers</a></p>`
      : '';

    const stored = findStoredSeo(descriptor);
    const merged = mergeDescriptorWithSeo(descriptor, stored);
    const canonical =
      normalizeHttpOrigin(merged.canonicalUrl) ? merged.canonicalUrl : descriptor.defaultCanonical;

    return finalize({
      descriptor,
      ogType: 'article',
      fallbackImage: post.coverImageUrl || '',
      ssrCoreLinksHtml: `${branchCta}${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
        currentBranch: relatedBranch,
      })}`,
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${effectiveOrigin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${effectiveOrigin}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: merged.h1Heading,
          description: normalizeSingleLineText(merged.metaDescription),
          datePublished: post.publishedAt || post.createdAt || '',
          dateModified: post.updatedAt || post.publishedAt || '',
          author: { '@type': 'Person', name: post.authorName || 'DiplomaToppers Editorial' },
          publisher: {
            '@type': 'Organization',
            name: settings.siteTitle?.trim() || 'DiplomaToppers',
          },
          mainEntityOfPage: canonical,
          ...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
        },
      ],
    });
  }

  // 5. Branch Page
  const branch = branches.find((b) => b.slug === segments[0]);
  if (!branch) {
    return notFoundResult(dataLoadFailed && branches.length === 0);
  }

  const breadcrumbs: Array<{ name: string; item: string }> = [
    { name: 'Home', item: `${effectiveOrigin}/` },
    { name: branch.name, item: `${effectiveOrigin}/${branch.slug}` },
  ];

  if (segments.length === 1) {
    const descriptor = buildBranchSeoDefaults(branch, settings.siteUrl, effectiveOrigin, {
      semesters,
      subjects,
      papers,
    });
    const branchSemLinks = semesters
      .filter((s) => s.branchId === branch.id)
      .sort((a, b) => a.semesterNumber - b.semesterNumber)
      .map(
        (s) =>
          `<li><a href="/${escapeHtml(branch.slug)}/semester-${s.semesterNumber}">${escapeHtml(s.name)}</a></li>`
      )
      .join('');
    return finalize({
      descriptor,
      ssrCoreLinksHtml: `<ul>${branchSemLinks}</ul>${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
        currentBranch: branch,
      })}`,
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: b.name,
            item: b.item,
          })),
        },
      ],
    });
  }

  // 6. Semester Page
  const semMatch = segments[1].match(/^semester-(\d+)$/);
  const semNum = semMatch ? Number(semMatch[1]) : 0;
  const semester = semesters.find(
    (s) => s.branchId === branch.id && s.semesterNumber === semNum
  );
  if (!semester) {
    return notFoundResult(false);
  }

  breadcrumbs.push({
    name: semester.name,
    item: `${effectiveOrigin}/${branch.slug}/semester-${semNum}`,
  });

  if (segments.length === 2) {
    const descriptor = buildSemesterSeoDefaults(
      branch,
      semester,
      settings.siteUrl,
      effectiveOrigin,
      { subjects, papers }
    );
    const semSubjects = subjects.filter(
      (s) => s.branchId === branch.id && s.semesterId === semester.id
    );
    const subjLinks = semSubjects
      .map(
        (s) =>
          `<li><a href="/${escapeHtml(branch.slug)}/semester-${semNum}/${escapeHtml(s.slug)}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</a></li>`
      )
      .join('');
    return finalize({
      descriptor,
      ssrCoreLinksHtml: `<ul>${subjLinks}</ul>${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
        currentBranch: branch,
        currentSemester: semester,
      })}`,
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: b.name,
            item: b.item,
          })),
        },
      ],
    });
  }

  // 7. Subject Page
  const subject = subjects.find(
    (s) => s.branchId === branch.id && s.semesterId === semester.id && s.slug === segments[2]
  );
  if (!subject) {
    return notFoundResult(false);
  }

  breadcrumbs.push({
    name: subject.name,
    item: `${effectiveOrigin}/${branch.slug}/semester-${semNum}/${subject.slug}`,
  });

  if (segments.length === 3) {
    const descriptor = buildSubjectSeoDefaults(
      branch,
      semester,
      subject,
      settings.siteUrl,
      effectiveOrigin,
      { papers, branchSubjects: subjects }
    );
    const subjectPaperLinks = papers
      .filter((p) => p.subjectId === subject.id)
      .map(
        (p) =>
          `<li><a href="/${escapeHtml(branch.slug)}/semester-${semNum}/${escapeHtml(subject.slug)}/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`
      )
      .join('');
    return finalize({
      descriptor,
      ssrCoreLinksHtml: `<ul>${subjectPaperLinks}</ul>${buildSsrRelatedLinksHtml({
        branches,
        semesters,
        subjects,
        papers,
        blogs,
        currentBranch: branch,
        currentSemester: semester,
        currentSubject: subject,
      })}`,
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: b.name,
            item: b.item,
          })),
        },
      ],
    });
  }

  // 8. Individual Paper Page
  if (segments.length > 4) {
    return notFoundResult(false);
  }

  const paper = papers.find(
    (p) => p.subjectId === subject.id && p.slug === segments[3]
  );
  if (!paper) {
    return notFoundResult(false);
  }

  breadcrumbs.push({
    name: `${paper.examSession} ${paper.examYear}`,
    item: `${effectiveOrigin}/${branch.slug}/semester-${semNum}/${subject.slug}/${paper.slug}`,
  });

  const descriptor = buildPaperSeoDefaults(
    branch,
    semester,
    subject,
    paper,
    settings.siteUrl,
    effectiveOrigin
  );
  const stored = findStoredSeo(descriptor);
  const merged = mergeDescriptorWithSeo(descriptor, stored);
  const canonical =
    normalizeHttpOrigin(merged.canonicalUrl) ? merged.canonicalUrl : descriptor.defaultCanonical;

  return finalize({
    descriptor,
    ssrCoreLinksHtml: `<p><a href="/${escapeHtml(branch.slug)}/semester-${semNum}/${escapeHtml(subject.slug)}">All ${escapeHtml(subject.name)} Papers</a></p>${buildSsrRelatedLinksHtml({
      branches,
      semesters,
      subjects,
      papers,
      blogs,
      currentBranch: branch,
      currentSemester: semester,
      currentSubject: subject,
      currentPaper: paper,
    })}`,
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: b.item,
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'DigitalDocument',
        name: paper.title,
        encodingFormat: 'application/pdf',
        url: canonical,
        ...(paper.createdAt ? { datePublished: paper.createdAt } : {}),
      },
    ],
  });
}

export function injectSeoIntoHtml(html: string, seo: ResolvedSsrRouteSeo): string {
  const hasExistingGoogleVerif = /<meta\s+name=["']google-site-verification["']/i.test(html);
  const metaInject = [
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    seo.keywords ? `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />` : '',
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    seo.ogImageUrl ? `<meta property="og:image" content="${escapeHtml(seo.ogImageUrl)}" />` : '',
    seo.ogImageUrl ? `<meta name="twitter:image" content="${escapeHtml(seo.ogImageUrl)}" />` : '',
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    seo.googleVerification && !hasExistingGoogleVerif
      ? `<meta name="google-site-verification" content="${escapeHtml(seo.googleVerification)}" />`
      : '',
    ...seo.jsonLd.map(
      (ld) => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`
    ),
  ]
    .filter(Boolean)
    .join('\n    ');

  const safeTitle = escapeHtml(normalizeSingleLineText(seo.title));
  const safeDesc = escapeHtml(normalizeSingleLineText(seo.description));
  const safeOgTitle = escapeHtml(normalizeSingleLineText(seo.ogTitle));
  const safeOgDesc = escapeHtml(normalizeSingleLineText(seo.ogDescription));

  const titleTag = `<title>${safeTitle}</title>`;
  let updatedHtml = html;
  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(updatedHtml)) {
    let replacedFirstTitle = false;
    updatedHtml = updatedHtml.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, () => {
      if (!replacedFirstTitle) {
        replacedFirstTitle = true;
        return titleTag;
      }
      return '';
    });
  } else if (/<\/head>/i.test(updatedHtml)) {
    updatedHtml = updatedHtml.replace(/<\/head>/i, `  ${titleTag}\n  </head>`);
  } else {
    updatedHtml = `${titleTag}\n${updatedHtml}`;
  }

  return updatedHtml
    .replace(
      /<meta\b[^>]*name=["']description["'][^>]*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\b[^>]*property=["']og:title["'][^>]*\/?>/i,
      `<meta property="og:title" content="${safeOgTitle}" />`
    )
    .replace(
      /<meta\b[^>]*property=["']og:description["'][^>]*\/?>/i,
      `<meta property="og:description" content="${safeOgDesc}" />`
    )
    .replace(
      /<meta\b[^>]*property=["']og:type["'][^>]*\/?>/i,
      `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`
    )
    .replace(
      /<meta\b[^>]*name=["']twitter:title["'][^>]*\/?>/i,
      `<meta name="twitter:title" content="${safeOgTitle}" />`
    )
    .replace(
      /<meta\b[^>]*name=["']twitter:description["'][^>]*\/?>/i,
      `<meta name="twitter:description" content="${safeOgDesc}" />`
    )
    .replace('<!-- SEO_META_INJECT -->', metaInject)
    .replace(
      '<!-- SSR_SEO_FALLBACK -->',
      `<noscript><main>${seo.ssrFallbackHtml}</main></noscript>`
    );
}
