import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ShareGuideModal } from '../../components/knowledge/ShareGuideModal';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import {
  getKnowledgeArticleById,
  recordArticleShareInStore,
  toggleBookmarkInStore,
  toggleChecklistItemInStore,
  toggleStepCompletionInStore,
  type KnowledgeArticle,
} from '../../data/knowledgeData';

/**
 * Dynamic Knowledge Guide Detail page matching Figma 463:3273 (Step 1) & 463:3461 (Step 2).
 */
export function KnowledgeGuideDetailPage() {
  const { articleId = '' } = useParams<{ articleId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [article, setArticle] = useState<KnowledgeArticle | undefined>(() =>
    getKnowledgeArticleById(articleId),
  );
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const { toastMessage, showToast } = useToast(3500);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const stepParam = searchParams.get('step');
  const activeStep: 1 | 2 = stepParam === '2' ? 2 : 1;

  useEffect(() => {
    setArticle(getKnowledgeArticleById(articleId));
    setVideoPlaying(false);
  }, [articleId]);

  useEffect(() => {
    if (article) {
      document.title = `${article.title} (Trang ${activeStep}/2) — CoffeeFed Care`;
    } else {
      document.title = 'Không tìm thấy tài liệu — CoffeeFed Care';
    }
  }, [article, activeStep]);

  const setStep = (step: 1 | 2) => {
    const next = new URLSearchParams(searchParams);
    if (step === 1) {
      next.delete('step');
    } else {
      next.set('step', '2');
    }
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = () => {
    if (!article) return;
    const updatedList = toggleBookmarkInStore(article.id);
    const updatedArticle = updatedList.find((item) => item.id === article.id);
    setArticle(updatedArticle);
    showToast(
      article.bookmarked
        ? 'Đã bỏ lưu tài liệu khỏi danh sách cá nhân.'
        : 'Đã lưu tài liệu vào Thư viện tri thức của bạn.',
    );
  };

  const handleToggleChecklist = (itemId: string) => {
    if (!article) return;
    const updatedList = toggleChecklistItemInStore(article.id, itemId);
    setArticle(updatedList.find((item) => item.id === article.id));
  };

  const handleToggleStepComplete = (step: 1 | 2) => {
    if (!article) return;
    const wasCompleted = article.completedSteps.includes(step);
    const updatedList = toggleStepCompletionInStore(article.id, step);
    setArticle(updatedList.find((item) => item.id === article.id));
    showToast(
      wasCompleted
        ? `Đã bỏ đánh dấu hoàn thành Bước ${step}.`
        : `Đã đánh dấu hoàn thành Bước ${step} (${step === 1 ? 'Nhận biết & kiểm tra' : 'Xử lý ban đầu'}).`,
    );
  };

  const handleConfirmShare = (id: string, targetGroup: string) => {
    const updatedList = recordArticleShareInStore(id);
    setArticle(updatedList.find((item) => item.id === id));
    setShareModalOpen(false);
    showToast(`Đã gửi hướng dẫn tới ${targetGroup}.`);
  };

  if (!article) {
    return (
      <PortalLayout activeNav="knowledge" canvas="slate">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-12 lg:px-[32px]">
          <div className="border border-border-subtle bg-white p-8 text-center">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
              THƯ VIỆN TRI THỨC
            </p>
            <h1 className="mt-2 text-[24px] font-bold text-portal-ink">
              Không tìm thấy bài viết hướng dẫn
            </h1>
            <p className="mt-2 text-[14px] text-ink-muted">
              Tài liệu có mã <span className="font-mono text-[#334155]">{articleId}</span> không tồn
              tại hoặc đã được cập nhật sang chuyên đề khác.
            </p>
            <div className="mt-6">
              <Link
                to={ROUTES.knowledge.list}
                className="inline-flex h-[42px] items-center gap-2 rounded-[6px] bg-brand-deep px-5 text-[14px] font-medium text-white hover:bg-primary-solid"
              >
                <img
                  src="/assets/knowledge/icon-arrow-back.svg"
                  alt=""
                  aria-hidden="true"
                  className="block max-w-none brightness-0 invert"
                />
                <span>Quay lại thư viện</span>
              </Link>
            </div>
          </div>
        </main>
      </PortalLayout>
    );
  }

  const activeChecklist =
    activeStep === 1 ? article.step1.fieldChecklist : article.step2.actionChecklist;
  const completedChecklistCount = activeChecklist.filter((c) => article.checkedItems[c.id]).length;
  const isCurrentStepCompleted = article.completedSteps.includes(activeStep);

  return (
    <PortalLayout activeNav="knowledge" canvas="slate">
      {/* Article Top Navigation Bar matching Figma 463:3274 / 463:3462 */}
      <div className="border-b border-border-subtle bg-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-[16px] lg:px-[32px]">
          <Link
            to={ROUTES.knowledge.list}
            className="inline-flex h-[44px] items-center justify-center gap-[12px] border border-border-subtle bg-white px-[20px] text-[14px] font-medium leading-[1.5] text-[#334155] transition-colors duration-150 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/knowledge/icon-arrow-back.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Quay lại thư viện</span>
          </Link>

          <Link
            to={ROUTES.knowledge.list}
            className="hidden text-[12px] font-semibold leading-[1.5] tracking-wider text-ink-muted hover:text-brand-deep md:inline-block"
          >
            THƯ VIỆN TRI THỨC
          </Link>

          <div className="flex flex-wrap items-center gap-[12px]">
            <button
              type="button"
              onClick={handleToggleBookmark}
              aria-pressed={article.bookmarked}
              className={`inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-[6px] border px-[14px] text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
                article.bookmarked
                  ? 'border-brand-deep bg-[#ecfdf5] text-primary-solid'
                  : 'border-border-subtle bg-white text-[#475569] hover:bg-canvas'
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill={article.bookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              >
                <path
                  d="M4 2.5C4 1.94772 4.44772 1.5 5 1.5H11C11.5523 1.5 12 1.94772 12 2.5V14L8 11.4L4 14V2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{article.bookmarked ? 'Đã lưu' : 'Lưu bài'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-[12px] bg-primary px-[20px] text-[14px] font-medium leading-[1.5] text-[#022c22] transition-colors duration-150 hover:bg-[#0ea572] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
            >
              <img
                src="/assets/knowledge/icon-share.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Chia sẻ cho xã viên</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1280px] px-4 py-[24px] lg:px-[32px]">
        {toastMessage && (
          <p
            role="status"
            className="mb-4 rounded-[8px] border border-mint-soft bg-[#ecfdf5] px-4 py-2.5 text-[13px] font-medium text-brand-deep"
          >
            {toastMessage}
          </p>
        )}

        {/* Title & Verification Header matching Figma 463:3284 */}
        <header className="pb-[24px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-[999px] bg-mint-soft px-[12px] py-[4px] text-[12px] font-medium leading-[1.5] text-brand-deep">
              {article.badgeLabel}
            </span>

            {/* Interactive Step Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Các bước hướng dẫn"
              className="inline-flex rounded-[8px] border border-border-subtle bg-white p-[3px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeStep === 1}
                onClick={() => setStep(1)}
                className={`cursor-pointer rounded-[6px] px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  activeStep === 1
                    ? 'bg-brand-deep text-white'
                    : 'text-[#475569] hover:text-portal-ink'
                }`}
              >
                Bước 1 · Nhận biết &amp; kiểm tra
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeStep === 2}
                onClick={() => setStep(2)}
                className={`cursor-pointer rounded-[6px] px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  activeStep === 2
                    ? 'bg-brand-deep text-white'
                    : 'text-[#475569] hover:text-portal-ink'
                }`}
              >
                Bước 2 · Xử lý ban đầu
              </button>
            </div>
          </div>

          <h1 className="mt-[14px] text-[28px] font-bold leading-[1.2] text-portal-ink lg:text-[36px]">
            {article.title}
          </h1>

          <p className="mt-[12px] text-[16px] font-normal leading-[24px] text-[#475569]">
            {article.summary}
          </p>

          {/* Verification & Meta Row */}
          <div className="mt-[20px] flex flex-wrap items-center gap-x-[40px] gap-y-2 text-[14px] leading-[1.5]">
            <div className="flex items-center gap-[8px] font-medium text-primary-solid">
              <img
                src="/assets/knowledge/icon-verified-md.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Được chuyên gia nông nghiệp xác thực</span>
            </div>

            <div className="flex items-center gap-[8px] text-[#475569]">
              <img
                src="/assets/knowledge/icon-calendar.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Cập nhật {article.updatedAt}</span>
            </div>

            <div className="flex items-center gap-[8px] text-[#475569]">
              <img
                src="/assets/knowledge/icon-schedule.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>{article.readMinutesLabel}</span>
            </div>

            <span className="text-[13px] text-ink-muted">{article.expertAuthor}</span>
          </div>
        </header>

        {/* Two-column Guide Layout */}
        <div className="grid grid-cols-1 items-start gap-[28px] lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr]">
          {/* Left Column: Illustration + Table of Contents */}
          <div className="space-y-[24px]">
            {/* Image / Video Preview Card */}
            <div className="relative overflow-hidden border border-border-subtle bg-white">
              <div className="relative h-[252px] w-full overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />

                {article.format === 'video' && (
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((prev) => !prev)}
                    aria-label={videoPlaying ? 'Thu gọn tóm tắt video' : 'Xem tóm tắt video hướng dẫn'}
                    className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-transform duration-150 hover:scale-105"
                  >
                    <span className="relative flex h-[48px] w-[48px] items-center justify-center">
                      <img
                        src="/assets/knowledge/icon-play-bg.svg"
                        alt=""
                        aria-hidden="true"
                        className="block max-w-none"
                      />
                      <img
                        src="/assets/knowledge/icon-play-arrow.svg"
                        alt=""
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block max-w-none"
                      />
                    </span>
                  </button>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-[rgba(6,78,59,0.92)] px-[20px] py-[12px]">
                  <p className="text-[14px] font-normal leading-[1.5] text-white">
                    {article.imageCaption}
                  </p>
                </div>
              </div>

              {article.format === 'video' && videoPlaying && article.videoChapters && (
                <div className="border-t border-border-subtle bg-canvas p-4">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-primary-solid">
                    Nội dung video ({article.durationLabel})
                  </p>
                  <p className="mt-1 text-[13px] text-[#475569]">{article.videoPreviewSummary}</p>
                  <ul className="mt-2.5 space-y-1.5">
                    {article.videoChapters.map((ch) => (
                      <li key={ch.time} className="flex items-start gap-2 text-[13px]">
                        <span className="rounded bg-mint-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brand-deep">
                          {ch.time}
                        </span>
                        <span className="text-[#334155]">{ch.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Table of Contents matching Figma 463:3297 / 463:3485 */}
            <aside
              aria-label="Mục lục hướng dẫn"
              className="border border-border-subtle bg-white px-[11px] py-[20px]"
            >
              <p className="px-[12px] text-[12px] font-semibold leading-[1.5] text-ink-muted">
                TRONG BÀI VIẾT
              </p>

              <nav className="mt-[12px] space-y-[4px]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`flex h-[44px] w-full cursor-pointer items-center px-[12px] text-left text-[14px] leading-[1.5] transition-colors duration-150 ${
                    activeStep === 1
                      ? 'bg-[#ecfdf5] font-semibold text-primary-solid'
                      : 'font-semibold text-[#475569] hover:bg-canvas'
                  }`}
                >
                  <span className="mr-3 tabular-nums">01</span>
                  <span>{article.step1.tocLabel1}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`flex h-[44px] w-full cursor-pointer items-center px-[12px] text-left text-[14px] leading-[1.5] transition-colors duration-150 ${
                    activeStep === 1
                      ? 'font-normal text-[#475569] hover:bg-canvas'
                      : 'font-normal text-[#475569] hover:bg-canvas'
                  }`}
                >
                  <span className="mr-3 tabular-nums">02</span>
                  <span>{article.step1.tocLabel2}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className={`flex h-[44px] w-full cursor-pointer items-center px-[12px] text-left text-[14px] leading-[1.5] transition-colors duration-150 ${
                    activeStep === 2
                      ? 'bg-[#ecfdf5] font-medium text-primary-solid'
                      : 'font-normal text-[#475569] hover:bg-canvas'
                  }`}
                >
                  <span className="mr-3 tabular-nums">03</span>
                  <span>{article.step2.tocLabel}</span>
                </button>
              </nav>

              <div className="mx-[12px] my-[16px] h-px bg-[#e2e8f0]" aria-hidden="true" />

              <div className="px-[12px]">
                <p className="text-[14px] font-semibold leading-[1.5] text-[#334155]">
                  Thông tin tham khảo
                </p>
                <p className="mt-[8px] text-[14px] font-normal leading-[1.5] text-[#475569]">
                  Hướng dẫn không thay thế đánh giá trực tiếp của chuyên gia nông nghiệp.
                </p>
              </div>
            </aside>
          </div>

          {/* Right Column: Step Content Card + Step Pagination */}
          <div>
            <section
              aria-label={
                activeStep === 1 ? 'Bước 1 — Nhận biết và kiểm tra' : 'Bước 2 — Xử lý ban đầu'
              }
              className="min-h-[568px] border border-border-subtle bg-white p-6 sm:p-[32px]"
            >
              {activeStep === 1 ? (
                <div>
                  <h2 className="text-[24px] font-bold leading-[1.4] text-portal-ink">
                    01. {article.step1.section1Title}
                  </h2>
                  <p className="mt-[14px] text-[16px] font-normal leading-[1.5] text-[#475569]">
                    {article.step1.section1Intro}
                  </p>

                  {/* Observation bullets box matching Figma 463:3309 */}
                  <div className="mt-[20px] bg-canvas p-[20px]">
                    <ul className="space-y-2 text-[16px] font-normal leading-[1.5] text-[#334155]">
                      {article.step1.observationBullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span aria-hidden="true" className="mt-[2px] text-primary-solid">
                            •
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <h2 className="mt-[32px] text-[24px] font-bold leading-[1.4] text-portal-ink">
                    02. {article.step1.section2Title}
                  </h2>
                  <p className="mt-[14px] text-[16px] font-normal leading-[1.5] text-[#475569]">
                    {article.step1.section2Description}
                  </p>

                  {/* Interactive Field Checklist */}
                  <div className="mt-[24px] rounded-[8px] border border-border-subtle bg-canvas p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-portal-ink">
                        Danh sách kiểm tra thực địa
                      </h3>
                      <span className="text-[12px] font-medium text-primary-solid">
                        Đã kiểm tra {completedChecklistCount}/{activeChecklist.length} mục
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {article.step1.fieldChecklist.map((item) => {
                        const checked = Boolean(article.checkedItems[item.id]);
                        return (
                          <label
                            key={item.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-[6px] border p-3 transition-colors duration-150 ${
                              checked
                                ? 'border-[#a7f3d0] bg-[#ecfdf5]'
                                : 'border-border-subtle bg-white hover:border-border-control'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleChecklist(item.id)}
                              className="mt-0.5 h-[16px] w-[16px] shrink-0 cursor-pointer accent-[#065f46]"
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block text-[14px] font-medium leading-[1.45] ${
                                  checked ? 'text-brand-deep' : 'text-portal-ink'
                                }`}
                              >
                                {item.label}
                              </span>
                              {item.detail && (
                                <span className="mt-0.5 block text-[12px] leading-[1.45] text-ink-muted">
                                  {item.detail}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleStepComplete(1)}
                        className={`cursor-pointer rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors duration-150 ${
                          isCurrentStepCompleted
                            ? 'bg-brand-deep text-white'
                            : 'border border-brand-deep bg-white text-brand-deep hover:bg-[#ecfdf5]'
                        }`}
                      >
                        {isCurrentStepCompleted
                          ? '✓ Đã hoàn thành Bước 1'
                          : 'Đánh dấu hoàn thành Bước 1'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="cursor-pointer rounded-[6px] bg-primary px-4 py-2 text-[13px] font-semibold text-[#022c22] hover:bg-[#0ea572]"
                      >
                        Tiếp tục: Xử lý ban đầu →
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-[24px] font-bold leading-[1.4] text-portal-ink">
                    03. {article.step2.sectionTitle}
                  </h2>
                  <p className="mt-[14px] text-[16px] font-normal leading-[1.5] text-[#475569]">
                    {article.step2.sectionDescription}
                  </p>

                  {/* Interactive Action Checklist */}
                  <div className="mt-[22px] rounded-[8px] border border-border-subtle bg-canvas p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-portal-ink">
                        Các bước xử lý &amp; theo dõi ban đầu
                      </h3>
                      <span className="text-[12px] font-medium text-primary-solid">
                        Đã thực hiện {completedChecklistCount}/{activeChecklist.length} mục
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {article.step2.actionChecklist.map((item) => {
                        const checked = Boolean(article.checkedItems[item.id]);
                        return (
                          <label
                            key={item.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-[6px] border p-3 transition-colors duration-150 ${
                              checked
                                ? 'border-[#a7f3d0] bg-[#ecfdf5]'
                                : 'border-border-subtle bg-white hover:border-border-control'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleChecklist(item.id)}
                              className="mt-0.5 h-[16px] w-[16px] shrink-0 cursor-pointer accent-[#065f46]"
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block text-[14px] font-medium leading-[1.45] ${
                                  checked ? 'text-brand-deep' : 'text-portal-ink'
                                }`}
                              >
                                {item.label}
                              </span>
                              {item.detail && (
                                <span className="mt-0.5 block text-[12px] leading-[1.45] text-ink-muted">
                                  {item.detail}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dosage & Safety Notes */}
                  <div className="mt-[20px] rounded-[8px] border border-[#fde68a] bg-[#fffbeb] p-5">
                    <h3 className="text-[14px] font-semibold text-[#92400e]">
                      {article.step2.dosageSafety.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.55] text-[#78350f]">
                      {article.step2.dosageSafety.dosageNote}
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-[13px] leading-[1.5] text-[#78350f]">
                      {article.step2.dosageSafety.safetyPrecautions.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span aria-hidden="true">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                    {article.step2.dosageSafety.preHarvestInterval && (
                      <p className="mt-2.5 border-t border-[#fde68a] pt-2 text-[13px] font-medium text-[#92400e]">
                        Thời gian cách ly: {article.step2.dosageSafety.preHarvestInterval}
                      </p>
                    )}
                  </div>

                  {/* When to escalate callout matching Figma 463:3498 */}
                  <div className="mt-[20px] flex items-start gap-[14px] bg-[#ecfdf5] p-[20px]">
                    <img
                      src="/assets/knowledge/icon-check-circle.svg"
                      alt=""
                      aria-hidden="true"
                      className="mt-[2px] block max-w-none shrink-0"
                    />
                    <div>
                      <p className="text-[16px] font-semibold leading-[1.5] text-brand-deep">
                        Khi nào nên nhờ chuyên gia?
                      </p>
                      <p className="mt-[6px] text-[14px] font-normal leading-[1.5] text-brand-deep">
                        {article.step2.whenToEscalate}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="cursor-pointer rounded-[6px] border border-border-subtle bg-white px-4 py-2 text-[13px] font-medium text-[#475569] hover:bg-canvas"
                    >
                      ← Quay lại: Nhận biết &amp; kiểm tra
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleStepComplete(2)}
                      className={`cursor-pointer rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors duration-150 ${
                        isCurrentStepCompleted
                          ? 'bg-brand-deep text-white'
                          : 'border border-brand-deep bg-white text-brand-deep hover:bg-[#ecfdf5]'
                      }`}
                    >
                      {isCurrentStepCompleted
                        ? '✓ Đã hoàn thành Bước 2'
                        : 'Đánh dấu hoàn thành Bước 2'}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Bottom Step Pagination matching Figma 463:3317–3323 & 463:3506–3512 */}
            <nav
              aria-label="Chuyển phần hướng dẫn"
              className="mt-[20px] flex flex-wrap items-center justify-between gap-4"
            >
              <p className="text-[14px] font-medium text-[#475569]">
                {activeStep === 1
                  ? 'Trang 1 / 2 · Nhận biết & kiểm tra'
                  : 'Trang 2 / 2 · Hướng xử lý ban đầu'}
              </p>

              <div className="flex flex-wrap items-center gap-[8px]">
                {activeStep === 2 && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white px-[20px] text-[14px] font-medium text-[#475569] transition-colors duration-150 hover:border-border-control hover:text-portal-ink"
                  >
                    ← Trang trước
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-current={activeStep === 1 ? 'page' : undefined}
                  className={`inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-[14px] font-medium transition-colors duration-150 ${
                    activeStep === 1
                      ? 'border-brand-deep bg-brand-deep text-white'
                      : 'border-border-subtle bg-white text-[#475569] hover:border-border-control'
                  }`}
                >
                  1
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  aria-current={activeStep === 2 ? 'page' : undefined}
                  className={`inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-[6px] border text-[14px] font-medium transition-colors duration-150 ${
                    activeStep === 2
                      ? 'border-brand-deep bg-brand-deep text-white'
                      : 'border-border-subtle bg-white text-[#475569] hover:border-border-control'
                  }`}
                >
                  2
                </button>

                {activeStep === 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-border-subtle bg-white px-[24px] text-[14px] font-medium text-[#475569] transition-colors duration-150 hover:border-border-control hover:text-portal-ink"
                  >
                    Trang sau →
                  </button>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* Bottom Share Banner matching Figma 463:3313 & 463:3502 */}
        <section
          aria-label="Lan tỏa kiến thức cho xã viên"
          className="mt-[28px] flex flex-wrap items-center justify-between gap-4 border border-border-subtle bg-white px-[23px] py-[12px]"
        >
          <div>
            <p className="text-[16px] font-semibold leading-[1.5] text-portal-ink">
              Lan tỏa kiến thức hữu ích đến xã viên
            </p>
            <p className="text-[12px] font-normal leading-[1.5] text-[#475569]">
              Chia sẻ hướng dẫn để cùng theo dõi và chăm sóc vườn tốt hơn.
              {article.sharedCount > 0 && ` (Đã chia sẻ ${article.sharedCount} lượt)`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-[12px] bg-primary px-[20px] text-[14px] font-medium leading-[1.5] text-[#022c22] transition-colors duration-150 hover:bg-[#0ea572] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
          >
            <img
              src="/assets/knowledge/icon-share.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>Chia sẻ cho xã viên</span>
          </button>
        </section>
      </main>

      <ShareGuideModal
        article={shareModalOpen ? article : null}
        onClose={() => setShareModalOpen(false)}
        onConfirmShare={handleConfirmShare}
      />
    </PortalLayout>
  );
}
