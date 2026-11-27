import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import type { KnowledgeArticle } from '../../data/knowledgeData';

interface KnowledgeCardProps {
  article: KnowledgeArticle;
  onToggleBookmark: (articleId: string) => void;
}

/**
 * Knowledge Library guide card matching Figma 463:3136 & 463:3324 card anatomy.
 */
export function KnowledgeCard({ article, onToggleBookmark }: KnowledgeCardProps) {
  const detailPath = ROUTES.knowledge.article(article.id);
  const completedCount = article.completedSteps.length;

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-border-subtle bg-white transition-[border-color,box-shadow,transform] duration-150 hover:border-primary hover:shadow-[0_8px_24px_rgba(5,46,31,0.06)] focus-within:ring-2 focus-within:ring-brand-deep/25 active:translate-y-[0.5px]">
      {/* Cover thumbnail + badges */}
      <div className="relative h-[151px] w-full shrink-0 overflow-hidden bg-[#f1f5f9]">
        <Link to={detailPath} className="block h-full w-full focus-visible:outline-none">
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Duration / read-time pill (top-left) */}
        <span className="pointer-events-none absolute left-[11px] top-[11px] rounded-[4px] bg-[rgba(15,23,42,0.78)] px-[8px] py-[4px] text-[12px] font-medium leading-[1.5] text-white">
          {article.durationLabel}
        </span>

        {/* Bookmark toggle button (top-right) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleBookmark(article.id);
          }}
          aria-pressed={article.bookmarked}
          aria-label={article.bookmarked ? `Bỏ lưu ${article.title}` : `Lưu ${article.title}`}
          title={article.bookmarked ? 'Đã lưu tài liệu' : 'Lưu tài liệu để xem lại'}
          className={`absolute right-[10px] top-[10px] inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-[7px] py-[4px] text-[11px] font-medium leading-[1.3] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            article.bookmarked
              ? 'bg-brand-deep text-white'
              : 'bg-white/92 text-[#334155] hover:bg-white hover:text-brand-deep'
          }`}
        >
          <svg
            width="13"
            height="13"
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
          <span>{article.bookmarked ? 'Đã lưu' : 'Lưu'}</span>
        </button>

        {/* Video play indicator matching Figma */}
        {article.format === 'video' && (
          <Link
            to={detailPath}
            aria-label={`Xem video ${article.title}`}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 group-hover:scale-105"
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
          </Link>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-[8px] p-[16px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-[999px] bg-mint-soft px-[10px] py-[2px] text-[12px] font-medium leading-[1.5] text-brand-deep">
            {article.categoryLabel}
          </span>
          {completedCount > 0 && (
            <span className="inline-flex items-center rounded-[999px] bg-[#ecfdf5] px-[8px] py-[2px] text-[11px] font-medium leading-[1.4] text-primary-solid">
              {completedCount === 2 ? 'Đã hoàn thành' : `Đã xem ${completedCount}/2`}
            </span>
          )}
        </div>

        <Link
          to={detailPath}
          className="line-clamp-2 min-h-[48px] text-[16px] font-semibold leading-[1.5] text-portal-ink transition-colors duration-150 hover:text-primary-solid focus-visible:outline-none focus-visible:underline"
        >
          {article.title}
        </Link>

        <p className="line-clamp-2 min-h-[42px] text-[14px] font-normal leading-[1.5] text-ink-muted">
          {article.summary}
        </p>

        <div className="flex min-h-[36px] items-start gap-[8px]">
          <img
            src="/assets/knowledge/icon-verified-sm.svg"
            alt=""
            aria-hidden="true"
            className="mt-[2px] block max-w-none shrink-0"
          />
          <span className="text-[12px] font-normal leading-[1.5] text-ink-muted">
            Được chuyên gia nông nghiệp xác thực
          </span>
        </div>

        <p className="text-[12px] font-normal leading-[1.5] text-ink-muted">
          Cập nhật {article.updatedAt}
        </p>

        <Link
          to={detailPath}
          className="mt-auto flex items-center justify-between pt-[2px] text-[14px] font-semibold leading-[1.5] text-primary-solid hover:text-brand-deep focus-visible:outline-none focus-visible:underline"
        >
          <span>{article.format === 'video' ? 'Xem video' : 'Đọc hướng dẫn'}</span>
          <img
            src="/assets/knowledge/icon-chevron-right-emerald.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
        </Link>
      </div>
    </article>
  );
}
