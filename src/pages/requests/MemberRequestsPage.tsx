import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ApproveRequestModal } from '../../components/requests/ApproveRequestModal';
import {
  MemberRequestsList,
  type RequestSortOption,
  type RequestStatusTab,
} from '../../components/requests/MemberRequestsList';
import { RejectRequestModal } from '../../components/requests/RejectRequestModal';
import { RequestPreviewPanel } from '../../components/requests/RequestPreviewPanel';
import { downloadRequestDocument } from '../../components/requests/documentDownload';
import { useFitPageSize } from '../../hooks/useFitPageSize';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import {
  approveMemberRequest,
  loadMemberRequests,
  rejectMemberRequest,
  type MemberRequestDocument,
  type MemberRequestRecord,
} from '../../data/memberRequestsData';

const ROW_HEIGHT = 72;

/**
 * HTX Portal Member Join Requests Page (Figma 463:1236 list + 463:1402 preview drawer).
 */
export function MemberRequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [requests, setRequests] = useState<MemberRequestRecord[]>(() =>
    loadMemberRequests(),
  );

  const selectedParam = searchParams.get('selected');

  const initialTab = useMemo<RequestStatusTab>(() => {
    if (selectedParam) {
      const target = loadMemberRequests().find((r) => r.id === selectedParam);
      if (target) return target.status;
    }
    return 'pending';
  }, [selectedParam]);

  const [statusTab, setStatusTab] = useState<RequestStatusTab>(initialTab);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<RequestSortOption>('newest');
  const [rowsRef, pageSize] = useFitPageSize(ROW_HEIGHT, { min: 3, max: 10 });

  const [approveTarget, setApproveTarget] = useState<MemberRequestRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<MemberRequestRecord | null>(null);
  const { toastMessage, showToast, clearToast } = useToast(3800);

  useEffect(() => {
    document.title = 'Yêu cầu tham gia — CoffeeFed Care';
  }, []);

  const countsByTab = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter((r) => r.status === 'pending').length,
      approved: requests.filter((r) => r.status === 'approved').length,
      rejected: requests.filter((r) => r.status === 'rejected').length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = (searchQuery || globalSearch).trim().toLowerCase();

    const filtered = requests.filter((req) => {
      if (statusTab !== 'all' && req.status !== statusTab) {
        return false;
      }
      if (q) {
        const normalizedPhone = req.phone.replace(/\s+/g, '');
        const normalizedQuery = q.replace(/\s+/g, '');
        const hit =
          req.farmerName.toLowerCase().includes(q) ||
          req.id.toLowerCase().includes(q) ||
          req.district.toLowerCase().includes(q) ||
          req.province.toLowerCase().includes(q) ||
          normalizedPhone.includes(normalizedQuery);
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return a.submittedAtIso.localeCompare(b.submittedAtIso);
      }
      if (sortBy === 'areaDesc') {
        return b.areaHa - a.areaHa;
      }
      if (sortBy === 'nameAsc') {
        return a.farmerName.localeCompare(b.farmerName, 'vi');
      }
      return b.submittedAtIso.localeCompare(a.submittedAtIso);
    });
  }, [requests, statusTab, searchQuery, globalSearch, sortBy]);

  const {
    safePage,
    totalPages,
    pagedItems: paginatedRequests,
    setPage,
    resetPage,
  } = usePagination(filteredRequests, pageSize);

  // Sync tab visibility if URL ?selected=<id> changes externally
  useEffect(() => {
    if (!selectedParam) return;
    const match = requests.find((r) => r.id === selectedParam);
    if (match && statusTab !== 'all' && statusTab !== match.status) {
      setStatusTab(match.status);
      resetPage();
    }
  }, [selectedParam, requests, statusTab, resetPage]);

  const selectedRequest = useMemo(() => {
    if (!selectedParam) return null;
    return requests.find((r) => r.id === selectedParam) ?? null;
  }, [requests, selectedParam]);

  const handleSelectRequest = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('selected', id);
    setSearchParams(next);
  };

  const handleClearSelection = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('selected');
    setSearchParams(next);
  };

  const handleTabChange = (nextTab: RequestStatusTab) => {
    setStatusTab(nextTab);
    resetPage();
  };

  const handleConfirmApprove = (requestId: string, note: string) => {
    const target = requests.find((r) => r.id === requestId);
    const updated = approveMemberRequest(requestId, note);
    setRequests(updated);
    setApproveTarget(null);
    if (target) {
      showToast(`Đã phê duyệt yêu cầu ${target.id} của ${target.farmerName}.`);
    }
  };

  const handleConfirmReject = (
    requestId: string,
    reason: string,
    note?: string,
  ) => {
    const target = requests.find((r) => r.id === requestId);
    const updated = rejectMemberRequest(requestId, reason, note);
    setRequests(updated);
    setRejectTarget(null);
    if (target) {
      showToast(`Đã từ chối yêu cầu ${target.id} của ${target.farmerName}.`);
    }
  };

  const handleDownloadDocument = (
    req: MemberRequestRecord,
    doc: MemberRequestDocument,
  ) => {
    const feedback = downloadRequestDocument(req, doc);
    showToast(feedback);
  };

  const startIndex =
    filteredRequests.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, filteredRequests.length);

  return (
    <PortalLayout
      activeNav="member-requests"
      canvas="slate"
      searchValue={globalSearch}
      onSearchChange={(val) => {
        setGlobalSearch(val);
        resetPage();
      }}
    >
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pt-[14px] pb-[16px] lg:px-[24px]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-[13px]">
          <span className="font-normal text-ink-muted">Không gian quản lý</span>
          <span className="text-ink-muted" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-portal-ink">Yêu cầu tham gia</span>
        </nav>

        <header className="mt-[8px] flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.3] text-portal-ink">
              Yêu cầu tham gia
            </h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[1.45] text-ink-muted">
              Xem xét hồ sơ nông dân và quản lý yêu cầu gia nhập hợp tác xã.
            </p>
          </div>

          <div className="sm:pt-[7px]">
            <span className="inline-flex h-[34px] items-center justify-center rounded-[7px] border border-border-subtle bg-white px-[15px] text-[12px] font-medium tabular-nums text-ink-muted">
              {requests.length} yêu cầu
            </span>
          </div>
        </header>

        {toastMessage && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between gap-3 rounded-[8px] border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2.5 text-[13px] font-medium text-brand-deep"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Đóng thông báo"
              className="cursor-pointer text-primary-solid hover:text-brand-deep"
            >
              ✕
            </button>
          </div>
        )}

        <div className="mt-[14px] grid min-h-[440px] flex-[1_1_0px] grid-cols-1 gap-[20px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <MemberRequestsList
            rowsRef={rowsRef}
            searchQuery={searchQuery}
            onSearchQueryChange={(val) => {
              setSearchQuery(val);
              resetPage();
            }}
            statusTab={statusTab}
            onTabChange={handleTabChange}
            countsByTab={countsByTab}
            sortBy={sortBy}
            onSortChange={(next) => {
              setSortBy(next);
              resetPage();
            }}
            paginatedRequests={paginatedRequests}
            totalFiltered={filteredRequests.length}
            selectedRequestId={selectedRequest?.id ?? null}
            onSelectRequest={handleSelectRequest}
            onResetToAll={() => {
              setSearchQuery('');
              setGlobalSearch('');
              setStatusTab('all');
              resetPage();
            }}
            safePage={safePage}
            totalPages={totalPages}
            startIndex={startIndex}
            endIndex={endIndex}
            onPageChange={setPage}
          />

          <div className="relative min-h-[420px] xl:min-h-0">
            <div className="h-full xl:absolute xl:inset-0">
              <RequestPreviewPanel
                request={selectedRequest}
                onApproveClick={(req) => setApproveTarget(req)}
                onRejectClick={(req) => setRejectTarget(req)}
                onDownloadDocument={handleDownloadDocument}
                onClearSelection={handleClearSelection}
              />
            </div>
          </div>
        </div>
      </main>

      <ApproveRequestModal
        request={approveTarget}
        onClose={() => setApproveTarget(null)}
        onConfirm={handleConfirmApprove}
      />

      <RejectRequestModal
        request={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />
    </PortalLayout>
  );
}
