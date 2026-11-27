import { useState } from 'react';
import {
  KNOWLEDGE_CATEGORY_TREE,
  type KnowledgeCategoryId,
  type KnowledgeFormat,
  type KnowledgeSubTopicId,
} from '../../data/knowledgeData';

interface KnowledgeCategorySidebarProps {
  selectedCategory: KnowledgeCategoryId | 'all';
  selectedSubTopic: KnowledgeSubTopicId | null;
  selectedFormat: KnowledgeFormat | 'all';
  onSelectAll: () => void;
  onSelectCategory: (categoryId: KnowledgeCategoryId) => void;
  onSelectSubTopic: (categoryId: KnowledgeCategoryId, subTopicId: KnowledgeSubTopicId) => void;
  onSelectFormat: (format: KnowledgeFormat | 'all') => void;
}

/**
 * Left category tree and format filter panel matching Figma 463:3195 / 463:3383.
 */
export function KnowledgeCategorySidebar({
  selectedCategory,
  selectedSubTopic,
  selectedFormat,
  onSelectAll,
  onSelectCategory,
  onSelectSubTopic,
  onSelectFormat,
}: KnowledgeCategorySidebarProps) {
  const [expandedMap, setExpandedMap] = useState<Record<KnowledgeCategoryId, boolean>>({
    'sau-benh-hai': true,
    'dinh-duong-dat': false,
    'canh-tac-ben-vung': false,
    'thu-hoach': false,
    'tieu-chuan-xuat-khau': false,
  });

  const toggleExpand = (categoryId: KnowledgeCategoryId) => {
    setExpandedMap((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const isAllSelected = selectedCategory === 'all' && !selectedSubTopic;

  return (
    <aside
      aria-label="Danh mục chuyên đề kiến thức"
      className="w-full shrink-0 border border-border-subtle bg-white px-[11px] py-[20px] lg:min-h-[600px] lg:w-[240px]"
    >
      <p className="px-[8px] text-[12px] font-semibold leading-[1.5] text-ink-muted">
        DANH MỤC CHUYÊN ĐỀ
      </p>

      {/* Tất cả kiến thức */}
      <button
        type="button"
        onClick={onSelectAll}
        className={`mt-[16px] flex h-[44px] w-full cursor-pointer items-center gap-[10px] px-[12px] text-left text-[14px] leading-[1.5] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep ${
          isAllSelected
            ? 'bg-[#ecfdf5] font-semibold text-primary-solid'
            : 'font-medium text-[#334155] hover:bg-canvas'
        }`}
      >
        <span className="flex h-[20px] w-[20px] shrink-0 items-center justify-center" aria-hidden="true">
          <img
            src="/assets/knowledge/icon-menu-book-active.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
        </span>
        <span>Tất cả kiến thức</span>
      </button>

      {/* Category tree */}
      <div className="mt-[10px] space-y-[6px]">
        {KNOWLEDGE_CATEGORY_TREE.map((cat) => {
          const isExpanded = expandedMap[cat.id] || selectedCategory === cat.id;
          const isCatActive = selectedCategory === cat.id && !selectedSubTopic;

          return (
            <div key={cat.id}>
              <div
                className={`flex items-center gap-[8px] px-[8px] py-[8px] transition-colors duration-150 ${
                  isCatActive ? 'bg-[#ecfdf5] text-primary-solid' : 'hover:bg-canvas'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(cat.id)}
                  aria-expanded={isExpanded}
                  aria-label={`Mở rộng ${cat.label}`}
                  className="flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
                >
                  <img
                    src={
                      isExpanded
                        ? '/assets/knowledge/icon-arrow-down.svg'
                        : '/assets/knowledge/icon-chevron-right-muted.svg'
                    }
                    alt=""
                    aria-hidden="true"
                    className="block max-w-none"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExpandedMap((prev) => ({ ...prev, [cat.id]: true }));
                    onSelectCategory(cat.id);
                  }}
                  className={`flex-1 cursor-pointer text-left text-[14px] leading-[1.5] focus-visible:outline-none ${
                    isCatActive
                      ? 'font-semibold text-primary-solid'
                      : isExpanded
                        ? 'font-semibold text-[#334155]'
                        : 'font-medium text-[#334155]'
                  }`}
                >
                  {cat.label}
                </button>
              </div>

              {isExpanded && cat.children.length > 0 && (
                <ul className="mt-[2px] space-y-[2px] pl-[34px] pr-[8px]">
                  {cat.children.map((sub) => {
                    const isSubActive = selectedSubTopic === sub.subTopicId;
                    return (
                      <li key={sub.subTopicId}>
                        <button
                          type="button"
                          onClick={() => onSelectSubTopic(cat.id, sub.subTopicId)}
                          className={`block w-full cursor-pointer py-[6px] text-left text-[14px] leading-[1.5] transition-colors duration-150 focus-visible:outline-none ${
                            isSubActive
                              ? 'font-semibold text-primary-solid'
                              : 'font-normal text-ink-muted hover:text-portal-ink'
                          }`}
                        >
                          {sub.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div className="mx-[8px] my-[18px] h-px bg-[#e2e8f0]" aria-hidden="true" />

      {/* Format Filter */}
      <p className="px-[8px] text-[12px] font-semibold leading-[1.5] text-ink-muted">
        ĐỊNH DẠNG
      </p>
      <div className="mt-[10px] space-y-[4px] px-[8px]">
        {(
          [
            { key: 'article', label: 'Bài viết hướng dẫn' },
            { key: 'video', label: 'Video hướng dẫn' },
          ] as const
        ).map((item) => {
          const isActive = selectedFormat === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectFormat(isActive ? 'all' : item.key)}
              aria-pressed={isActive}
              className={`flex w-full cursor-pointer items-center justify-between py-[5px] text-left text-[14px] leading-[1.5] transition-colors duration-150 focus-visible:outline-none ${
                isActive
                  ? 'font-semibold text-primary-solid'
                  : 'font-normal text-[#334155] hover:text-primary-solid'
              }`}
            >
              <span>{item.label}</span>
              {isActive && (
                <span className="h-[6px] w-[6px] rounded-full bg-primary" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Manager note */}
      <div className="mt-[28px] px-[8px]">
        <p className="text-[12px] font-semibold leading-[1.5] text-primary-solid">
          Dành cho quản lý HTX
        </p>
        <p className="mt-[4px] text-[12px] font-normal leading-[1.5] text-ink-muted">
          Tra cứu và chia sẻ cho xã viên.
        </p>
      </div>
    </aside>
  );
}
