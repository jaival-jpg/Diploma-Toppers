import { useEffect } from 'react';
import { useCatalog } from '../contexts/CatalogContext';
import {
  normalizeHttpOrigin,
  normalizePagePath,
  normalizeSingleLineText,
  resolveSiteOrigin,
} from '../services/seoDefaults';
import type { SeoFaqItem, SeoMetadata } from '../types/academic';

interface BreadcrumbEntry {
  name: string;
  path: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  faqs?: SeoFaqItem[];
  breadcrumbs?: BreadcrumbEntry[];
  noindex?: boolean;
  resolvedSeo?: SeoMetadata;
  paperSchema?: {
    name: string;
    datePublished?: string;
  };
  articleSchema?: {
    headline: string;
    description: string;
    datePublished?: string;
    dateModified?: string;
    authorName: string;
    image?: string;
  };
}

export function SeoHead({
  title,
  description,
  path,
  keywords,
  faqs,
  breadcrumbs,
  noindex = false,
  resolvedSeo,
  paperSchema,
  articleSchema,
}: SeoHeadProps) {
  const { settings, seoMetadata, loading: catalogLoading } = useCatalog();

  useEffect(() => {
    // Avoid overwriting SSR-delivered <title> and meta tags with placeholder fallback titles
    // during initial hydration while CatalogContext is still loading Firestore data.
    if (catalogLoading && !noindex && seoMetadata.length === 0) {
      return;
    }

    const normalizedPath = normalizePagePath(path);
    const dbRecord = noindex
      ? undefined
      : resolvedSeo ||
        seoMetadata.find((item) => normalizePagePath(item.pagePath) === normalizedPath);

    const activeCustomRecord =
      dbRecord && dbRecord.isCustomized ? dbRecord : undefined;

    const baseOrigin = resolveSiteOrigin(settings.siteUrl, window.location.origin);
    const defaultCanonical =
      normalizedPath === '/' ? `${baseOrigin}/` : `${baseOrigin}${normalizedPath}`;

    const effectiveTitle = normalizeSingleLineText(
      resolvedSeo?.seoTitle || dbRecord?.seoTitle || title
    );
    const effectiveDescription = normalizeSingleLineText(
      resolvedSeo?.metaDescription || activeCustomRecord?.metaDescription || description
    );
    const candidateCanonical = (resolvedSeo?.canonicalUrl || activeCustomRecord?.canonicalUrl || '').trim();
    const effectiveCanonical =
      candidateCanonical && normalizeHttpOrigin(candidateCanonical)
        ? candidateCanonical
        : defaultCanonical;

    const effectiveOgTitle = normalizeSingleLineText(
      resolvedSeo?.ogTitle || dbRecord?.ogTitle || effectiveTitle
    );
    const effectiveOgDescription = normalizeSingleLineText(
      resolvedSeo?.ogDescription || activeCustomRecord?.ogDescription || effectiveDescription
    );
    const effectiveOgImage =
      (resolvedSeo?.ogImageUrl || activeCustomRecord?.ogImageUrl || '').trim() ||
      articleSchema?.image ||
      '';

    const combinedKeywords = [
      (resolvedSeo?.focusKeyword || activeCustomRecord?.focusKeyword || '').trim(),
      (resolvedSeo?.secondaryKeywords || activeCustomRecord?.secondaryKeywords || '').trim(),
      keywords?.trim(),
    ]
      .filter(Boolean)
      .filter((val, idx, arr) => arr.indexOf(val) === idx)
      .join(', ');

    const effectiveFaqs =
      resolvedSeo?.faqs && resolvedSeo.faqs.length > 0
        ? resolvedSeo.faqs
        : activeCustomRecord?.faqs && activeCustomRecord.faqs.length > 0
        ? activeCustomRecord.faqs
        : faqs || [];

    const effectiveIndex = resolvedSeo
      ? resolvedSeo.robotsIndex
      : dbRecord
      ? dbRecord.robotsIndex
      : true;
    const effectiveFollow = resolvedSeo
      ? resolvedSeo.robotsFollow
      : dbRecord
      ? dbRecord.robotsFollow
      : true;

    const robotsDirective = noindex
      ? 'noindex, nofollow'
      : `${effectiveIndex ? 'index' : 'noindex'}, ${effectiveFollow ? 'follow' : 'nofollow'}`;

    document.title = effectiveTitle;

    const setMeta = (selector: string, attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const removeMeta = (selector: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.remove();
    };

    setMeta('meta[name="description"]', 'name', 'description', effectiveDescription);
    setMeta('meta[property="og:title"]', 'property', 'og:title', effectiveOgTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', effectiveOgDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', effectiveCanonical);
    setMeta('meta[property="og:type"]', 'property', 'og:type', articleSchema ? 'article' : 'website');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', effectiveOgTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', effectiveOgDescription);
    setMeta('meta[name="robots"]', 'name', 'robots', robotsDirective);

    if (combinedKeywords && !noindex) {
      setMeta('meta[name="keywords"]', 'name', 'keywords', combinedKeywords);
    } else {
      removeMeta('meta[name="keywords"]');
    }

    if (effectiveOgImage) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', effectiveOgImage);
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', effectiveOgImage);
    } else {
      removeMeta('meta[property="og:image"]');
      removeMeta('meta[name="twitter:image"]');
    }

    // Only update google-site-verification if a valid token is configured in Website Settings;
    // never delete an existing verification meta tag baked into index.html.
    const rawVerif = settings.googleVerification?.trim() || '';
    const verifMatch = rawVerif.match(/content=["']([^"']+)["']/i);
    const verifToken = (verifMatch?.[1] || rawVerif).trim();
    if (verifToken && /^[a-zA-Z0-9_-]{8,128}$/.test(verifToken)) {
      setMeta(
        'meta[name="google-site-verification"]',
        'name',
        'google-site-verification',
        verifToken
      );
    }

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', effectiveCanonical);

    const existingDynamic = document.querySelectorAll('script[data-dt-jsonld="true"]');
    existingDynamic.forEach((node) => node.remove());

    const schemas: Array<Record<string, unknown>> = [];
    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: b.path === '/' ? `${baseOrigin}/` : `${baseOrigin}${b.path}`,
        })),
      });
    }
    if (paperSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'DigitalDocument',
        name: paperSchema.name,
        encodingFormat: 'application/pdf',
        url: effectiveCanonical,
        ...(paperSchema.datePublished ? { datePublished: paperSchema.datePublished } : {}),
      });
    }
    if (articleSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: articleSchema.headline,
        description: articleSchema.description,
        mainEntityOfPage: effectiveCanonical,
        author: {
          '@type': 'Person',
          name: articleSchema.authorName || 'DiplomaToppers Editorial',
        },
        publisher: {
          '@type': 'Organization',
          name: settings.siteTitle || 'DiplomaToppers',
        },
        ...(articleSchema.datePublished ? { datePublished: articleSchema.datePublished } : {}),
        ...(articleSchema.dateModified ? { dateModified: articleSchema.dateModified } : {}),
        ...(articleSchema.image ? { image: articleSchema.image } : {}),
      });
    }
    const validFaqs = effectiveFaqs.filter((f) => f && f.question?.trim() && f.answer?.trim());
    if (validFaqs.length > 0 && !noindex) {
      schemas.push({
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

    for (const schema of schemas) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-dt-jsonld', 'true');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [
    title,
    description,
    path,
    keywords,
    faqs,
    breadcrumbs,
    noindex,
    resolvedSeo,
    paperSchema,
    articleSchema,
    settings,
    seoMetadata,
    catalogLoading,
  ]);

  return null;
}
