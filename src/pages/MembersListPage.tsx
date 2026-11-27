import { useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../components/layout/PortalLayout';
import {
  MembersFilterBar,
  type MemberStatusFilter,
} from '../components/members/MembersFilterBar';
import { MembersTable, type MemberSortKey } from '../components/members/MembersTable';
import { SuspendMemberModal } from '../components/members/SuspendMemberModal';
import { usePagination } from '../hooks/usePagination';
import { useToast } from '../hooks/useToast';
import {
  getMemberCounts,
  loadMembers,
  updateMemberStatusInStore,
  type MemberRecord,
} from '../data/membersData';

/**
 * HTX Portal Member Screen 1 — Danh sách thành viên HTX (Figma node 463:3513, 1440×1024).
 */
export function MembersListPage() {
  const [members, setMembers] = useState<MemberRecord[]>(() => loadMembers());
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>('all');
  const [joinPeriod, setJoinPeriod] = useState<'all' | '2023' | '2024'>('all');
  const [areaFilter, setAreaFilter] = useState<'all' | 'lt10' | 'gte10'>('all');

  const [sortKey, setSortKey] = useState<MemberSortKey | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(5);

  const [suspendTarget, setSuspendTarget] = useState<MemberRecord | null>(null);
  const { toastMessage, showToast } = useToast(3500);

  useEffect(() => {
    document.title = 'Danh sách thành viên HTX — CoffeeFed Care';
  }, []);

  const counts = useMemo(() => getMemberCounts(members), [members]);

  const filteredMembers = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();
    const list = members.filter((m) => {
      if (q) {
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
          m.code.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (statusFilter === 'active' && m.status === 'suspended') return false;
      if (statusFilter === 'suspended' && m.status !== 'suspended') return false;
      if (joinPeriod === '2023' && m.joinYear !== 2023) return false;
      if (joinPeriod === '2024' && m.joinYear !== 2024) return false;
      if (areaFilter === 'lt10' && m.areaHa >= 10) return false;
      if (areaFilter === 'gte10' && m.areaHa < 10) return false;
      return true;
    });

    if (!sortKey) return list;

    return [...list].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortAsc ? av - bv : bv - av;
      }
      return sortAsc
        ? String(av).localeCompare(String(bv), 'vi')
        : String(bv).localeCompare(String(av), 'vi');
    });
  }, [
    members,
    searchQuery,
    globalSearch,
    statusFilter,
    joinPeriod,
    areaFilter,
    sortKey,
    sortAsc,
  ]);

  const {
    safePage,
    totalPages,
    startIndex,
    pagedItems: paginatedMembers,
    setPage,
    resetPage,
  } = usePagination(filteredMembers, pageSize);

  const handleSort = (key: MemberSortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const handleResetFilters = () => {
    setGlobalSearch('');
    setSearchQuery('');
    setStatusFilter('all');
    setJoinPeriod('all');
    setAreaFilter('all');
    setSortKey(null);
    resetPage();
  };

  const handleToggleAll = () => {
    if (selectedIds.length === filteredMembers.length && filteredMembers.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredMembers.map((m) => m.id));
    }
  };

  const handleToggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleActivateDirect = (member: MemberRecord) => {
    const updated = updateMemberStatusInStore(member.id, 'active');
    setMembers(updated);
    showToast(`Đã chuyển ${member.name} (${member.code}) sang trạng thái Hoạt động.`);
  };

  const handleConfirmSuspend = (memberId: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    const updated = updateMemberStatusInStore(memberId, 'suspended', reason);
    setMembers(updated);
    setSuspendTarget(null);
    if (target) {
      showToast(`Đã tạm ngưng ${target.name} (${target.code}).`);
    }
  };

  const handleExportList = () => {
    showToast(`Đã xuất danh sách ${filteredMembers.length} thành viên HTX.`);
  };

  return (
    <PortalLayout
      activeNav="members"
      canvas="slate"
      searchValue={globalSearch}
      onSearchChange={setGlobalSearch}
    >
      <main className="mx-auto w-full max-w-[1180px] px-4 pt-[32px] pb-[28px] lg:px-[32px]">
        {/* Header & Summary Pills */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold leading-[15px] tracking-wide text-ink-muted">
              THÀNH VIÊN / DANH SÁCH
            </p>
            <h1 className="mt-[8px] text-[24px] font-semibold leading-[42px] text-portal-ink sm:text-[28px]">
              Danh sách thành viên HTX
            </h1>
            <p className="mt-[3px] text-[13px] font-normal leading-[20px] text-ink-muted">
              Quản lý hồ sơ, hoạt động canh tác và trạng thái thành viên.
            </p>
          </div>

          <div className="sm:pt-[27px]">
            <button
              type="button"
              onClick={handleExportList}
              className="inline-flex h-[40px] w-[160px] cursor-pointer items-center justify-center gap-[10px] rounded-[8px] bg-primary-solid text-[13px] font-semibold leading-[20px] text-white transition-colors duration-150 hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 active:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/assets/members/icon-export.svg"
                alt=""
                aria-hidden="true"
                className="block max-w-none"
              />
              <span>Xuất danh sách</span>
            </button>
          </div>
        </header>

        {/* Summary Pills Row */}
        <div className="mt-[6px] flex flex-wrap items-center gap-[10px]">
          <span className="inline-flex h-[32px] items-center gap-[8px] rounded-[16px] bg-[#ecfdf5] px-[12px] text-[12px] font-medium leading-[18px] text-brand-deep">
            <img
              src="/assets/members/icon-users.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>{counts.active} thành viên hoạt động</span>
          </span>

          <span className="inline-flex h-[32px] items-center gap-[8px] rounded-[16px] bg-[#f1f5f9] px-[12px] text-[12px] font-medium leading-[18px] text-[#4b5563]">
            <img
              src="/assets/members/icon-pause-pill.svg"
              alt=""
              aria-hidden="true"
              className="block max-w-none"
            />
            <span>{counts.suspended} tạm ngưng</span>
          </span>
        </div>

        {toastMessage && (
          <p
            role="status"
            className="mt-3 rounded-[8px] border border-mint-soft bg-[#ecfdf5] px-4 py-2 text-[12px] font-medium text-brand-deep"
          >
            {toastMessage}
          </p>
        )}

        <MembersFilterBar
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          joinPeriod={joinPeriod}
          onJoinPeriodChange={setJoinPeriod}
          areaFilter={areaFilter}
          onAreaFilterChange={setAreaFilter}
          onResetFilters={handleResetFilters}
        />

        <MembersTable
          totalFiltered={filteredMembers.length}
          allSelected={
            filteredMembers.length > 0 && selectedIds.length === filteredMembers.length
          }
          selectedIds={selectedIds}
          paginatedMembers={paginatedMembers}
          pageSize={pageSize}
          safePage={safePage}
          totalPages={totalPages}
          startIndex={startIndex}
          onToggleAll={handleToggleAll}
          onToggleRow={handleToggleRow}
          onSort={handleSort}
          onActivateDirect={handleActivateDirect}
          onRequestSuspend={setSuspendTarget}
          onResetFilters={handleResetFilters}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            resetPage();
          }}
          onPageChange={setPage}
        />

        <SuspendMemberModal
          member={suspendTarget}
          onClose={() => setSuspendTarget(null)}
          onConfirm={handleConfirmSuspend}
        />
      </main>
    </PortalLayout>
  );
}
