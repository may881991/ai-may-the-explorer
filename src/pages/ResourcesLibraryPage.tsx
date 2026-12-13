import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, BookOpen, RefreshCw, Search, X } from 'lucide-react';
import type { CategoryDTO, ResourceDTO } from '../types/resource.ts';
import { useLocale } from '../lib/i18n.tsx';
import { HERO_ILLUSTRATION } from '../lib/illustrations.ts';
import { updatePageMeta } from '../lib/format.ts';
import { IllustrationFrame } from '../components/IllustrationFrame.tsx';
import { FeaturedResourceSpotlight } from '../components/FeaturedResourceSpotlight.tsx';
import { ResourceCard } from '../components/ResourceCard.tsx';
import {
  STATIC_CATEGORIES,
  STATIC_RESOURCES,
  fetchApiJson,
  getStaticFilteredResources,
} from '../lib/public-catalog.ts';

// Temporarily hidden while the library grows; set to true to show the full Browse section by default.
const SHOW_BROWSE_LIBRARY_SECTION = false;

export function ResourcesLibraryPage() {
  const { locale, t } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);
  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(initialQuery);

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [resources, setResources] = useState<ResourceDTO[]>([]);
  const [allPublished, setAllPublished] = useState<ResourceDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Keep page SEO metadata in sync with locale
  useEffect(() => {
    updatePageMeta({
      title:
        locale === 'my'
          ? 'အခမဲ့ အရင်းအမြစ်များ | May The Explorer'
          : 'Free Resources | May The Explorer',
      description: t.hero.description,
      path: '/resources',
    });
  }, [locale, t.hero.description]);

  // Debounce search input cleanly (180ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reflect filters in URL search params
  useEffect(() => {
    const next = new URLSearchParams();
    if (selectedCategory !== 'all') next.set('category', selectedCategory);
    if (debouncedQuery) next.set('q', debouncedQuery);
    setSearchParams(next, { replace: true });
  }, [selectedCategory, debouncedQuery, setSearchParams]);

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (debouncedQuery) params.set('search', debouncedQuery);

      const queryStr = params.toString();
      const [catRes, resList, allRes] = await Promise.all([
        fetchApiJson<{ categories: CategoryDTO[] }>('/api/categories'),
        fetchApiJson<{ resources: ResourceDTO[] }>(
          `/api/resources${queryStr ? `?${queryStr}` : ''}`,
        ),
        queryStr
          ? fetchApiJson<{ resources: ResourceDTO[] }>('/api/resources')
          : Promise.resolve(null),
      ]);

      // If hosted on a static-only host where /api/* returns index.html,
      // gracefully serve the bundled published catalog instead of failing JSON parse.
      if (
        (!catRes.ok && catRes.isStaticHostFallback) ||
        (!resList.ok && resList.isStaticHostFallback)
      ) {
        setCategories(STATIC_CATEGORIES);
        setResources(
          getStaticFilteredResources({
            categorySlug: selectedCategory,
            search: debouncedQuery,
          }),
        );
        setAllPublished(STATIC_RESOURCES);
        return;
      }

      if (!catRes.ok || !resList.ok) {
        throw new Error(t.library.errorTitle);
      }

      setCategories(catRes.data.categories ?? []);
      setResources(resList.data.resources ?? []);

      if (allRes && allRes.ok) {
        setAllPublished(allRes.data.resources ?? []);
      } else if (!queryStr) {
        setAllPublished(resList.data.resources ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.library.errorTitle);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedQuery, t.library.errorTitle]);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const featuredResource = useMemo(
    () =>
      allPublished.find((r) => r.isFeatured) ??
      allPublished[0] ??
      null,
    [allPublished],
  );

  const isFiltered = selectedCategory !== 'all' || debouncedQuery.length > 0;
  const showBrowseLibrary = SHOW_BROWSE_LIBRARY_SECTION || isFiltered;

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchInput('');
    setDebouncedQuery('');
  };

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    window.requestAnimationFrame(() => {
      const section = document.getElementById('library-grid');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Hero Section */}
      <section
        aria-labelledby="resources-hero-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
      >
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <p className="text-xs sm:text-sm font-semibold text-[#9E4E16]">
            {t.hero.kicker}
          </p>

          <h1
            id="resources-hero-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#263D75] leading-[1.15] tracking-tight text-balance"
          >
            {t.hero.title}
          </h1>

          <p className="text-base sm:text-[17px] text-[#18264A]/80 leading-relaxed max-w-2xl">
            {t.hero.description}
          </p>

          {/* Search Bar */}
          <div className="pt-2 max-w-xl">
            <label htmlFor="resource-search-input" className="sr-only">
              {t.hero.searchLabel}
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-5 h-5 text-[#263D75]/55 absolute left-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="resource-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full min-h-[48px] pl-12 pr-11 py-3 rounded-xl bg-[#FAF7F2] border border-[#263D75]/20 text-[#18264A] placeholder:text-[#18264A]/45 text-sm sm:text-base focus:outline-none focus:border-[#263D75] focus:ring-2 focus:ring-[#263D75]/20 transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedQuery('');
                  }}
                  aria-label={t.hero.clearSearch}
                  className="absolute right-3 p-1.5 rounded-lg text-[#18264A]/55 hover:text-[#263D75] hover:bg-[#263D75]/8 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="mt-2.5 text-xs text-[#18264A]/65">
              {t.hero.noSignupNote}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <IllustrationFrame
            src={HERO_ILLUSTRATION.src}
            alt={
              locale === 'my'
                ? HERO_ILLUSTRATION.altMy
                : HERO_ILLUSTRATION.altEn
            }
            title={t.brandName}
            priority
            className="w-full h-full aspect-[16/9] lg:aspect-auto rounded-2xl border border-[#263D75]/12"
            imgClassName="lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Featured Resource Spotlight (shown above the grid when browsing unfiltered) */}
      {!showBrowseLibrary && loading && (
        <div
          aria-live="polite"
          className="rounded-3xl bg-[#FAF7F2] border border-[#263D75]/10 p-8 sm:p-10 animate-pulse space-y-4"
        >
          <div className="h-4 w-36 bg-[#263D75]/10 rounded" />
          <div className="h-8 w-2/3 bg-[#263D75]/12 rounded" />
          <div className="h-4 w-full max-w-xl bg-[#263D75]/8 rounded" />
          <div className="h-11 w-48 bg-[#263D75]/10 rounded-xl mt-4" />
        </div>
      )}

      {!showBrowseLibrary && !loading && error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FAF7F2] border border-[#9E4E16]/30 p-8 text-center space-y-4"
        >
          <div className="w-11 h-11 rounded-xl bg-[#E58A49]/20 text-[#9E4E16] flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-display text-lg font-bold text-[#263D75]">
              {t.library.errorTitle}
            </h3>
            <p className="text-sm text-[#18264A]/75">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadLibrary}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{t.library.retry}</span>
          </button>
        </div>
      )}

      {!loading && !error && !isFiltered && featuredResource && (
        <FeaturedResourceSpotlight resource={featuredResource} />
      )}

      {/* Main Library Section: Filters + Grid (temporarily hidden unless searching/filtering) */}
      {showBrowseLibrary && (
        <section
          id="library-grid"
          aria-labelledby="library-section-heading"
          className="space-y-7 scroll-mt-24"
        >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#263D75]/12">
          <h2
            id="library-section-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]"
          >
            {t.library.sectionTitle}
          </h2>
          {!loading && !error && (
            <p className="text-sm font-medium text-[#18264A]/65 tabular-nums">
              {t.library.showingCount(resources.length)}
            </p>
          )}
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter resources by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 min-h-[42px] rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] ${
              selectedCategory === 'all'
                ? 'bg-[#263D75] text-[#FAF7F2]'
                : 'bg-[#FAF7F2] text-[#263D75] border border-[#263D75]/15 hover:bg-[#263D75]/6'
            }`}
          >
            {t.library.allCategories}
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            const label = locale === 'my' ? cat.nameMy : cat.nameEn;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 min-h-[42px] rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] ${
                  active
                    ? 'bg-[#263D75] text-[#FAF7F2]'
                    : 'bg-[#FAF7F2] text-[#263D75] border border-[#263D75]/15 hover:bg-[#263D75]/6'
                }`}
              >
                <span>{label}</span>
                {typeof cat.publishedCount === 'number' &&
                  cat.publishedCount > 0 && (
                    <span
                      className={`ml-2 text-xs tabular-nums ${
                        active ? 'text-[#FAF7F2]/80' : 'text-[#263D75]/55'
                      }`}
                    >
                      {cat.publishedCount}
                    </span>
                  )}
              </button>
            );
          })}
        </div>

        {/* Loading State */}
        {loading && (
          <div
            aria-live="polite"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/10 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#263D75]/8" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-1/2 bg-[#263D75]/10 rounded" />
                  <div className="h-5 w-4/5 bg-[#263D75]/12 rounded" />
                  <div className="h-4 w-full bg-[#263D75]/8 rounded" />
                  <div className="h-10 w-full bg-[#263D75]/10 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FAF7F2] border border-[#9E4E16]/30 p-8 text-center space-y-4"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E58A49]/20 text-[#9E4E16] flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-display text-lg font-bold text-[#263D75]">
                {t.library.errorTitle}
              </h3>
              <p className="text-sm text-[#18264A]/75">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadLibrary}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.library.retry}</span>
            </button>
          </div>
        )}

        {/* Empty State (Search or Empty Category) */}
        {!loading && !error && resources.length === 0 && (
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#263D75]/12 p-10 sm:p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#B9C7B4]/35 text-[#263D75] flex items-center justify-center mx-auto">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h3 className="font-display text-xl font-bold text-[#263D75]">
                {debouncedQuery
                  ? t.library.emptySearchTitle
                  : t.library.emptyCategoryTitle}
              </h3>
              <p className="text-sm sm:text-base text-[#18264A]/75 leading-relaxed">
                {debouncedQuery
                  ? t.library.emptySearchBody
                  : t.library.emptyCategoryBody}
              </p>
            </div>
            {isFiltered && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] rounded-xl bg-[#263D75] text-[#FAF7F2] text-sm font-medium hover:bg-[#1E3160] transition-colors cursor-pointer"
                >
                  {t.library.resetFilters}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Responsive Resource Card Grid */}
        {!loading && !error && resources.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        )}
        </section>
      )}

      {/* Six Curated Categories Directory */}
      {categories.length > 0 && (
        <section
          id="categories"
          aria-labelledby="categories-directory-heading"
          className="pt-8 border-t border-[#263D75]/12 space-y-6 scroll-mt-24"
        >
          <div className="max-w-2xl space-y-2">
            <h2
              id="categories-directory-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#263D75]"
            >
              {t.library.categoriesDirectoryTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#18264A]/75 leading-relaxed">
              {t.library.categoriesDirectorySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, idx) => {
              const name = locale === 'my' ? cat.nameMy : cat.nameEn;
              const desc =
                locale === 'my' ? cat.descriptionMy : cat.descriptionEn;
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`text-left p-6 rounded-2xl border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D75] ${
                    active
                      ? 'bg-[#263D75] text-[#FAF7F2] border-[#263D75]'
                      : 'bg-[#FAF7F2] text-[#18264A] border-[#263D75]/12 hover:border-[#263D75]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2.5 text-xs tabular-nums">
                    <span
                      className={`font-display font-bold ${
                        active ? 'text-[#E58A49]' : 'text-[#9E4E16]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span
                      className={
                        active ? 'text-[#FAF7F2]/80' : 'text-[#18264A]/60'
                      }
                    >
                      {t.library.resourceCount(cat.publishedCount ?? 0)}
                    </span>
                  </div>
                  <h3
                    className={`font-display text-lg font-bold mb-2 ${
                      active ? 'text-[#FAF7F2]' : 'text-[#263D75]'
                    }`}
                  >
                    {name}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      active ? 'text-[#FAF7F2]/85' : 'text-[#18264A]/75'
                    }`}
                  >
                    {desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
