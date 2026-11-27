import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { KnowledgeCard } from '../../components/knowledge/KnowledgeCard';
import { KnowledgeCategorySidebar } from '../../components/knowledge/KnowledgeCategorySidebar';
import { useToast } from '../../hooks/useToast';
import {
  loadKnowledgeArticles,
  toggleBookmarkInStore,
  type KnowledgeArticle,
  type KnowledgeCategoryId,
  type KnowledgeFormat,
  type KnowledgeQuickTopic,
  type KnowledgeSubTopicId,
} from '../../data/knowledgeData';

const PAGE_SIZE = 6;

const QUICK_TOPIC_PILLS: { key: KnowledgeQuickTopic; label: string }[] = [
  { key: 'all', label: 'Tất cả chủ đề' },
  { key: 'benh-tren-la', label: 'Bệnh trên lá' },
  { key: 'dat-phan-bon', label: 'Đất & phân bón' },
  { key: 'thu-hoach', label: 'Thu hoạch' },
  { key: 'video', label: 'Video hướng dẫn' },
];

/**
 * Thư viện tri thức — HTX (Figma nodes 463:3136 Trang 1 & 463:3324 Trang 2).
 */
export function KnowledgeLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<KnowledgeArticle[]>(() => loadKnowledgeArticles());

  const [topbarSearch, setTopbarSearch] = useState('');
  const [heroSearchInput, setHeroSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [quickTopic, setQuickTopic] = useState<KnowledgeQuickTopic>('all');
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategoryId | 'all'>('all');
  const [selectedSubTopic, setSelectedSubTopic] = useState<KnowledgeSubTopicId | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<KnowledgeFormat | 'all'>('all');

  const { toastMessage, showToast } = useToast(3000);

  const rawPage = Number(searchParams.get('page') || '1');
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  useEffect(() => {
    document.title = `Thư viện tri thức — Trang ${currentPage} — CoffeeFed Care`;
  }, [currentPage]);

  const setPageInUrl = (page: number) => {
    const next = new URLSearchParams(searchParams);
    if (page <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(page));
    }
    setSearchParams(next);
  };

  const bookmarkedCount = useMemo(
    () => articles.filter((item) => item.bookmarked).length,
    [articles],
  );

  const filteredArticles = useMemo(() => {
    const query = (appliedSearch || heroSearchInput || topbarSearch).trim().toLowerCase();

    return articles.filter((item) => {
      if (query) {
        const haystack = [
          item.title,
          item.summary,
          item.categoryLabel,
          item.badgeLabel,
          item.step1.section1Intro,
          ...item.step1.observationBullets,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (quickTopic === 'da-luu' && !item.bookmarked) return false;
      if (
        quickTopic !== 'all' &&
        quickTopic !== 'da-luu' &&
        !item.quickTopics.includes(quickTopic)
      ) {
        return false;
      }

      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
      if (selectedSubTopic && item.subTopicId !== selectedSubTopic) return false;
      if (selectedFormat !== 'all' && item.format !== selectedFormat) return false;

      return true;
    });
  }, [
    articles,
    appliedSearch,
    heroSearchInput,
    topbarSearch,
    quickTopic,
    selectedCategory,
    selectedSubTopic,
    selectedFormat,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const pagedArticles = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredArticles.slice(start, start + PAGE_SIZE);
  }, [filteredArticles, safePage]);

  const startDisplay = filteredArticles.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endDisplay = Math.min(safePage * PAGE_SIZE, filteredArticles.length);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(heroSearchInput);
    setPageInUrl(1);
  };

  const handleTopbarSearchChange = (value: string) => {
    setTopbarSearch(value);
    setPageInUrl(1);
  };

  const handleSelectQuickTopic = (topic: KnowledgeQuickTopic) => {
    setQuickTopic(topic);
    if (topic === 'all') {
      setSelectedCategory('all');
      setSelectedSubTopic(null);
      setSelectedFormat('all');
    }
    setPageInUrl(1);
  };

  const handleSelectAllCategories = () => {
    setSelectedCategory('all');
    setSelectedSubTopic(null);
    setQuickTopic('all');
    setPageInUrl(1);
  };

  const handleSelectCategory = (categoryId: KnowledgeCategoryId) => {
    setSelectedCategory(categoryId);
    setSelectedSubTopic(null);
    setQuickTopic('all');
    setPageInUrl(1);
  };

  const handleSelectSubTopic = (
    categoryId: KnowledgeCategoryId,
    subTopicId: KnowledgeSubTopicId,
  ) => {
    setSelectedCategory(categoryId);
    setSelectedSubTopic(subTopicId);
    setQuickTopic('all');
    setPageInUrl(1);
  };

  const handleSelectFormat = (format: KnowledgeFormat | 'all') => {
    setSelectedFormat(format);
    setPageInUrl(1);
  };

  const handleResetFilters = () => {
    setTopbarSearch('');
    setHeroSearchInput('');
    setAppliedSearch('');
    setQuickTopic('all');
    setSelectedCategory('all');
    setSelectedSubTopic(null);
    setSelectedFormat('all');
    setPageInUrl(1);
  };

  const handleToggleBookmark = (articleId: string) => {
    const target = articles.find((item) => item.id === articleId);
    const updated = toggleBookmarkInStore(articleId);
    setArticles(updated);
    if (target) {
      showToast(
        target.bookmarked
          ? `Đã bỏ lưu "${target.title}".`
          : `Đã lưu "${target.title}" vào danh sách xem lại.`,
      );
    }
  };

  const hasActiveFilters =
    Boolean((appliedSearch || heroSearchInput || topbarSearch).trim()) ||
    quickTopic !== 'all' ||
    selectedCategory !== 'all' ||
    Boolean(selectedSubTopic) ||
    selectedFormat !== 'all';

  return (
    <PortalLayout
      activeNav="knowledge"
      canvas="slate"
      searchValue={topbarSearch}
      onSearchChange={handleTopbarSearchChange}
    >
      {/* Compact Top White Header & Search Bar */}
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-[12px] lg:px-[28px]">
          {/* Title Row + Role Indicator */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h1 className="text-[20px] font-bold leading-[1.3] text-portal-ink sm:text-[22px]">
                  Kiến thức canh tác &amp; bệnh hại cà phê
                </h1>
              </div>
              <p className="mt-[2px] text-[13px] font-normal leading-[1.4] text-ink-muted">
                Tra cứu hướng dẫn đã được xác thực · Nội dung cập nhật bởi đội ngũ chuyên gia nông nghiệp.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-[6px] pt-[2px]">
              <img
                src="/assets/knowledge/icon-visibility.svg"
                alt=""
                aria-hidden="true"
                className="block h-[16px] w-[16px] max-w-none"
              />
              <span className="text-[12px] font-normal leading-[1.4] text-ink-muted">
                Quản lý HTX · Chỉ xem
              </span>
            </div>
          </div>

          {/* Compact Search Bar & Quick Topic Pills */}
          <div className="mt-[10px] flex flex-col gap-[8px]">
            <form
              onSubmit={handleHeroSearchSubmit}
              className="flex flex-col gap-[8px] sm:flex-row sm:items-center sm:gap-[10px]"
            >
              <div className="flex h-[38px] w-full flex-1 items-center gap-[8px] rounded-[8px] border border-border-control bg-canvas px-[10px] transition-colors focus-within:border-brand-deep focus-within:bg-white sm:max-w-[540px]">
                <img
                  src="/assets/knowledge/icon-search.svg"
                  alt=""
                  aria-hidden="true"
                  className="block h-[16px] w-[16px] max-w-none shrink-0"
                />
                <input
                  type="search"
                  value={heroSearchInput}
                  onChange={(e) => {
                    setHeroSearchInput(e.target.value);
                    if (!e.target.value) setAppliedSearch('');
                    setPageInUrl(1);
                  }}
                  placeholder="Tìm triệu chứng, bệnh hại, hướng dẫn canh tác..."
                  aria-label="Tìm triệu chứng, bệnh hại, hướng dẫn canh tác"
                  className="h-full w-full bg-transparent text-[13px] font-normal leading-[1.45] text-portal-ink placeholder:text-ink-muted focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-[38px] w-full shrink-0 cursor-pointer rounded-[8px] bg-primary px-[16px] text-[13px] font-semibold leading-[1.45] text-[#022c22] transition-colors duration-150 hover:bg-[#0ea572] active:bg-[#0c9668] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
              >
                Tìm kiếm
              </button>
            </form>

            {/* Quick topic pills */}
            <div
              role="group"
              aria-label="Lọc nhanh theo chủ đề"
              className="flex flex-wrap items-center gap-[6px]"
            >
              {QUICK_TOPIC_PILLS.map((pill) => {
                const isActive = quickTopic === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => handleSelectQuickTopic(pill.key)}
                    aria-pressed={isActive}
                    className={`cursor-pointer rounded-[999px] px-[11px] py-[4px] text-[12px] font-medium leading-[1.45] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                      isActive
                        ? 'bg-mint-soft text-brand-deep'
                        : 'border border-border-subtle bg-canvas text-[#475569] hover:border-border-control hover:text-portal-ink'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleSelectQuickTopic(quickTopic === 'da-luu' ? 'all' : 'da-luu')}
                aria-pressed={quickTopic === 'da-luu'}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[999px] px-[11px] py-[4px] text-[12px] font-medium leading-[1.45] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                  quickTopic === 'da-luu'
                    ? 'bg-mint-soft text-brand-deep'
                    : 'border border-border-subtle bg-canvas text-[#475569] hover:border-border-control hover:text-portal-ink'
                }`}
              >
                <span>Đã lưu ({bookmarkedCount})</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ml-auto cursor-pointer text-[12px] font-medium text-primary-solid hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[16px] pb-[24px] lg:px-[28px]">
        {toastMessage && (
          <p
            role="status"
            className="mb-4 rounded-[8px] border border-mint-soft bg-[#ecfdf5] px-4 py-2.5 text-[13px] font-medium text-brand-deep"
          >
            {toastMessage}
          </p>
        )}

        <div className="flex flex-col items-start gap-[24px] lg:flex-row">
          <KnowledgeCategorySidebar
            selectedCategory={selectedCategory}
            selectedSubTopic={selectedSubTopic}
            selectedFormat={selectedFormat}
            onSelectAll={handleSelectAllCategories}
            onSelectCategory={handleSelectCategory}
            onSelectSubTopic={handleSelectSubTopic}
            onSelectFormat={handleSelectFormat}
          />

          <section aria-label="Danh sách bài viết và video" className="min-w-0 flex-1 w-full">
            {/* Section heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[24px] font-bold leading-[1.4] text-portal-ink">
                Khám phá kiến thức
              </h2>
              <span className="text-[14px] font-normal leading-[1.5] text-ink-muted">
                {filteredArticles.length} nội dung
              </span>
            </div>

            {/* Cards Grid */}
            {pagedArticles.length === 0 ? (
              <div className="mt-[20px] flex min-h-[340px] flex-col items-center justify-center border border-border-subtle bg-white p-8 text-center">
                <p className="text-[16px] font-semibold text-portal-ink">
                  Không tìm thấy nội dung phù hợp với bộ lọc hiện tại
                </p>
                <p className="mt-1.5 text-[14px] text-ink-muted">
                  Thử tìm bằng từ khóa khác hoặc đặt lại bộ lọc để xem toàn bộ thư viện.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 cursor-pointer rounded-[6px] bg-brand-deep px-4 py-2 text-[14px] font-medium text-white hover:bg-primary-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Xem tất cả kiến thức
                </button>
              </div>
            ) : (
              <div className="mt-[18px] grid grid-cols-1 gap-[24px] sm:grid-cols-2 xl:grid-cols-3">
                {pagedArticles.map((article) => (
                  <KnowledgeCard
                    key={article.id}
                    article={article}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}

            {/* Pagination Footer matching Figma 463:3266–3272 & 463:3454–3460 */}
            {filteredArticles.length > 0 && (
              <nav
                aria-label="Phân trang thư viện tri thức"
                className="mt-[32px] flex flex-wrap items-center justify-between gap-4"
              >
                <p className="text-[14px] font-normal leading-[1.5] text-ink-muted">
                  Hiển thị {startDisplay}–{endDisplay} trên {filteredArticles.length} nội dung
                </p>

                <div className="flex flex-wrap items-center gap-[8px]">
                  {safePage > 1 && (
                    <button
                      type="button"
                      onClick={() => setPageInUrl(safePage - 1)}
                      className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white px-[20px] text-[14px] font-medium text-[#475569] transition-colors duration-150 hover:border-border-control hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      ← Trang trước
                    </button>
                  )}

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => {
                    const isCurrent = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setPageInUrl(pageNum)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                          isCurrent
                            ? 'border-brand-deep bg-brand-deep text-white'
                            : 'border-border-subtle bg-white text-[#475569] hover:border-border-control hover:text-portal-ink'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  {safePage < totalPages && (
                    <button
                      type="button"
                      onClick={() => setPageInUrl(safePage + 1)}
                      className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white px-[24px] text-[14px] font-medium text-[#475569] transition-colors duration-150 hover:border-border-control hover:text-portal-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                    >
                      Trang sau →
                    </button>
                  )}
                </div>
              </nav>
            )}
          </section>
        </div>
      </main>
    </PortalLayout>
  );
}
