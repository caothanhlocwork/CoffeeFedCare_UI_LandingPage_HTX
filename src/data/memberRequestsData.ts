import { readStorage, writeStorage } from '../services/storage';

export type MemberRequestStatus = 'pending' | 'approved' | 'rejected';

export interface MemberRequestDocument {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'JPG' | 'PNG';
  fileSize: string;
  previewImage: string;
  description: string;
  certificateNumber: string;
  issuedDate: string;
  landParcelCode: string;
}

export interface MemberRequestRecord {
  id: string;
  farmerName: string;
  roleLabel: string;
  avatar: string;
  phone: string;
  age: number;
  householdSize: number;
  district: string;
  province: string;
  address: string;
  areaHa: number;
  coffeeVarieties: string[];
  farmingExperienceYears: number;
  submittedDate: string;
  submittedAtIso: string;
  status: MemberRequestStatus;
  documents: MemberRequestDocument[];
  reviewerNote?: string;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

const STORAGE_KEY = 'coffeefed_member_requests_v1';

export const DEFAULT_MEMBER_REQUESTS: MemberRequestRecord[] = [
  {
    id: 'YC-012',
    farmerName: 'Nông dân YC-012',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-yc-012.png',
    phone: '0901 234 567',
    age: 42,
    householdSize: 4,
    district: 'Cư M’gar',
    province: 'Đắk Lắk',
    address: 'Thôn 4, xã Ea Tar, huyện Cư M’gar, Đắk Lắk',
    areaHa: 1.5,
    coffeeVarieties: ['Robusta'],
    farmingExperienceYears: 12,
    submittedDate: '20/10/2026',
    submittedAtIso: '2026-10-20T09:15:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-012-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '2.4 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Bản xem trước minh họa',
        certificateNumber: 'BM 901425',
        issuedDate: '12/05/2021',
        landParcelCode: 'Thửa 123 · Tờ bản đồ 05',
      },
    ],
  },
  {
    id: 'YC-2026-001',
    farmerName: 'Nguyễn Văn Hùng',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-hung.png',
    phone: '0912 345 678',
    age: 46,
    householdSize: 5,
    district: 'Buôn Ma Thuột',
    province: 'Đắk Lắk',
    address: 'Buôn Kô Tam, xã Ea Tu, TP. Buôn Ma Thuột, Đắk Lắk',
    areaHa: 3.2,
    coffeeVarieties: ['Robusta', 'TR4'],
    farmingExperienceYears: 16,
    submittedDate: '20/10/2026',
    submittedAtIso: '2026-10-20T08:40:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-001-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '3.1 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Giấy chứng nhận QSDĐ nông nghiệp',
        certificateNumber: 'DK 412890',
        issuedDate: '18/09/2019',
        landParcelCode: 'Thửa 48 · Tờ bản đồ 12',
      },
    ],
  },
  {
    id: 'YC-2026-002',
    farmerName: 'Trần Thị Mai',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-mai.png',
    phone: '0983 456 789',
    age: 38,
    householdSize: 4,
    district: 'Krông Pắc',
    province: 'Đắk Lắk',
    address: 'Thôn Tân Lập, xã Ea Kênh, huyện Krông Pắc, Đắk Lắk',
    areaHa: 2.4,
    coffeeVarieties: ['Robusta'],
    farmingExperienceYears: 9,
    submittedDate: '19/10/2026',
    submittedAtIso: '2026-10-19T16:25:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-002-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '2.1 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Bản sao công chứng QSDĐ',
        certificateNumber: 'KP 778312',
        issuedDate: '04/03/2022',
        landParcelCode: 'Thửa 87 · Tờ bản đồ 09',
      },
    ],
  },
  {
    id: 'YC-2026-003',
    farmerName: 'Lê Văn Thành',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-thanh.png',
    phone: '0974 567 890',
    age: 51,
    householdSize: 6,
    district: 'Cư Kuin',
    province: 'Đắk Lắk',
    address: 'Thôn 2, xã Ea Bhôk, huyện Cư Kuin, Đắk Lắk',
    areaHa: 4.1,
    coffeeVarieties: ['Robusta', 'Catimor'],
    farmingExperienceYears: 20,
    submittedDate: '19/10/2026',
    submittedAtIso: '2026-10-19T11:10:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-003-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '2.8 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Hồ sơ quyền sử dụng đất vườn',
        certificateNumber: 'CK 209541',
        issuedDate: '27/07/2020',
        landParcelCode: 'Thửa 215 · Tờ bản đồ 03',
      },
    ],
  },
  {
    id: 'YC-2026-004',
    farmerName: 'Phạm Thị Hoa',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-hoa.png',
    phone: '0965 678 901',
    age: 35,
    householdSize: 3,
    district: 'Buôn Đôn',
    province: 'Đắk Lắk',
    address: 'Thôn Thống Nhất, xã Ea Bar, huyện Buôn Đôn, Đắk Lắk',
    areaHa: 1.8,
    coffeeVarieties: ['Robusta'],
    farmingExperienceYears: 7,
    submittedDate: '18/10/2026',
    submittedAtIso: '2026-10-18T15:50:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-004-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '1.9 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Giấy chứng nhận QSDĐ đất cây lâu năm',
        certificateNumber: 'BD 654018',
        issuedDate: '09/11/2021',
        landParcelCode: 'Thửa 64 · Tờ bản đồ 14',
      },
    ],
  },
  {
    id: 'YC-2026-005',
    farmerName: 'Hoàng Văn Đức',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-duc.png',
    phone: '0936 789 012',
    age: 44,
    householdSize: 5,
    district: 'Ea H’leo',
    province: 'Đắk Lắk',
    address: 'Thôn 7, xã Ea Khal, huyện Ea H’leo, Đắk Lắk',
    areaHa: 2.9,
    coffeeVarieties: ['Robusta', 'TRS1'],
    farmingExperienceYears: 14,
    submittedDate: '18/10/2026',
    submittedAtIso: '2026-10-18T10:05:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-005-1',
        fileName: 'Land_Certificate.pdf',
        fileType: 'PDF',
        fileSize: '2.6 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Bản scan sổ đỏ vùng trồng cà phê',
        certificateNumber: 'EH 334901',
        issuedDate: '15/01/2023',
        landParcelCode: 'Thửa 109 · Tờ bản đồ 08',
      },
    ],
  },
  {
    id: 'YC-2026-006',
    farmerName: 'Đặng Thị Lan',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-mai.png',
    phone: '0918 552 341',
    age: 39,
    householdSize: 4,
    district: 'Krông Buk',
    province: 'Đắk Lắk',
    address: 'Thôn 3, xã Pơng Drang, huyện Krông Buk, Đắk Lắk',
    areaHa: 2.1,
    coffeeVarieties: ['Robusta', 'Arabica'],
    farmingExperienceYears: 11,
    submittedDate: '17/10/2026',
    submittedAtIso: '2026-10-17T14:30:00+07:00',
    status: 'pending',
    documents: [
      {
        id: 'DOC-006-1',
        fileName: 'Land_Certificate_KrongBuk.pdf',
        fileType: 'PDF',
        fileSize: '2.2 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Giấy chứng nhận QSDĐ và trích lục thửa đất',
        certificateNumber: 'KB 882190',
        issuedDate: '22/08/2022',
        landParcelCode: 'Thửa 32 · Tờ bản đồ 11',
      },
    ],
  },
  {
    id: 'YC-2026-007',
    farmerName: 'Bùi Văn Tâm',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-hung.png',
    phone: '0962 441 809',
    age: 47,
    householdSize: 5,
    district: 'Ea Kar',
    province: 'Đắk Lắk',
    address: 'Thôn Xuân Phú, xã Cư Ni, huyện Ea Kar, Đắk Lắk',
    areaHa: 3.6,
    coffeeVarieties: ['Robusta', 'Arabica'],
    farmingExperienceYears: 15,
    submittedDate: '15/10/2026',
    submittedAtIso: '2026-10-15T09:20:00+07:00',
    status: 'approved',
    documents: [
      {
        id: 'DOC-007-1',
        fileName: 'Land_Certificate_EaKar.pdf',
        fileType: 'PDF',
        fileSize: '2.7 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Sổ đỏ chính chủ & bản đồ ranh giới lô trồng',
        certificateNumber: 'EK 519204',
        issuedDate: '10/04/2020',
        landParcelCode: 'Thửa 75 · Tờ bản đồ 06',
      },
    ],
    reviewerNote: 'Đã đối chiếu sổ đỏ và diện tích canh tác thực tế tại xã Cư Ni. Đủ điều kiện tham gia HTX.',
    reviewedBy: 'Nguyễn Văn Hùng',
    reviewedAt: '16/10/2026 · 14:20',
  },
  {
    id: 'YC-2026-008',
    farmerName: 'Võ Thị Hạnh',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-hoa.png',
    phone: '0945 778 210',
    age: 33,
    householdSize: 3,
    district: 'Lăk',
    province: 'Đắk Lắk',
    address: 'Buôn Jun, thị trấn Liên Sơn, huyện Lăk, Đắk Lắk',
    areaHa: 1.9,
    coffeeVarieties: ['Arabica'],
    farmingExperienceYears: 6,
    submittedDate: '14/10/2026',
    submittedAtIso: '2026-10-14T13:15:00+07:00',
    status: 'approved',
    documents: [
      {
        id: 'DOC-008-1',
        fileName: 'Land_Certificate_Lak.pdf',
        fileType: 'PDF',
        fileSize: '2.0 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Giấy chứng nhận QSDĐ và cam kết canh tác bền vững',
        certificateNumber: 'LK 110482',
        issuedDate: '03/06/2023',
        landParcelCode: 'Thửa 19 · Tờ bản đồ 04',
      },
    ],
    reviewerNote: 'Hồ sơ hợp lệ, vườn cây đạt tiêu chuẩn tham gia chuỗi liên kết 4C.',
    reviewedBy: 'Nguyễn Văn Hùng',
    reviewedAt: '15/10/2026 · 09:45',
  },
  {
    id: 'YC-2026-009',
    farmerName: 'Trương Quốc Bảo',
    roleLabel: 'Nông dân',
    avatar: '/assets/requests/avatar-thanh.png',
    phone: '0908 312 654',
    age: 49,
    householdSize: 4,
    district: 'Krông Ana',
    province: 'Đắk Lắk',
    address: 'Thôn Quỳnh Ngọc, xã Ea Na, huyện Krông Ana, Đắk Lắk',
    areaHa: 2.7,
    coffeeVarieties: ['Robusta'],
    farmingExperienceYears: 13,
    submittedDate: '12/10/2026',
    submittedAtIso: '2026-10-12T10:45:00+07:00',
    status: 'rejected',
    documents: [
      {
        id: 'DOC-009-1',
        fileName: 'Land_Certificate_KrongAna.pdf',
        fileType: 'PDF',
        fileSize: '1.4 MB',
        previewImage: '/assets/requests/land-certificate-sample.png',
        description: 'Bản chụp giấy chứng nhận QSDĐ (thiếu mặt sơ đồ)',
        certificateNumber: 'KA 904312',
        issuedDate: '19/02/2018',
        landParcelCode: 'Thửa 141 · Tờ bản đồ 02',
      },
    ],
    rejectionReason:
      'Giấy chứng nhận QSDĐ đính kèm bị mờ và thiếu trang sơ đồ thửa đất; đề nghị bổ sung bản scan đầy đủ.',
    reviewerNote: 'Đã liên hệ nông dân qua điện thoại để hướng dẫn chụp bổ sung mặt 2 của sổ đỏ.',
    reviewedBy: 'Nguyễn Văn Hùng',
    reviewedAt: '13/10/2026 · 16:10',
  },
];

function formatNowVi(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

export function formatRequestAreaHa(areaHa: number): string {
  return `${Number.isInteger(areaHa) ? areaHa.toFixed(1) : areaHa} Ha`;
}

/**
 * Load all member join requests from localStorage with safe fallback to seeded data.
 */
export function loadMemberRequests(): MemberRequestRecord[] {
  const parsed = readStorage<MemberRequestRecord[] | null>(STORAGE_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_MEMBER_REQUESTS;
  }
  return parsed.map((item) => ({
    ...item,
    status:
      item.status === 'approved' || item.status === 'rejected'
        ? item.status
        : 'pending',
  }));
}

/**
 * Persist member join requests list to localStorage.
 */
export function saveMemberRequests(requests: MemberRequestRecord[]): void {
  writeStorage(STORAGE_KEY, requests);
}

/**
 * Find a single join request record by its ID.
 */
export function getMemberRequestById(id: string): MemberRequestRecord | undefined {
  return loadMemberRequests().find((r) => r.id === id);
}

/**
 * Approve a pending join request and persist the updated state.
 */
export function approveMemberRequest(
  id: string,
  note?: string,
): MemberRequestRecord[] {
  const current = loadMemberRequests();
  const trimmedNote = note?.trim();
  const updated = current.map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'approved' as const,
          rejectionReason: undefined,
          reviewerNote:
            trimmedNote ||
            item.reviewerNote ||
            'Đã đối chiếu thông tin cá nhân và giấy chứng nhận QSDĐ hợp lệ.',
          reviewedBy: 'Nguyễn Văn Hùng',
          reviewedAt: formatNowVi(),
        }
      : item,
  );
  saveMemberRequests(updated);
  return updated;
}

/**
 * Reject a pending join request with a mandatory reason and optional internal note.
 */
export function rejectMemberRequest(
  id: string,
  reason: string,
  note?: string,
): MemberRequestRecord[] {
  const current = loadMemberRequests();
  const trimmedReason = reason.trim();
  const trimmedNote = note?.trim();
  const updated = current.map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'rejected' as const,
          rejectionReason: trimmedReason || 'Hồ sơ chưa đáp ứng đủ điều kiện tham gia HTX.',
          reviewerNote: trimmedNote || item.reviewerNote,
          reviewedBy: 'Nguyễn Văn Hùng',
          reviewedAt: formatNowVi(),
        }
      : item,
  );
  saveMemberRequests(updated);
  return updated;
}

/**
 * Save or update an internal reviewer note without altering approval status.
 */
export function updateMemberRequestNote(
  id: string,
  note: string,
): MemberRequestRecord[] {
  const current = loadMemberRequests();
  const updated = current.map((item) =>
    item.id === id
      ? {
          ...item,
          reviewerNote: note.trim(),
        }
      : item,
  );
  saveMemberRequests(updated);
  return updated;
}

/**
 * Restore all member join requests back to the initial seeded records.
 */
export function resetMemberRequests(): MemberRequestRecord[] {
  saveMemberRequests(DEFAULT_MEMBER_REQUESTS);
  return DEFAULT_MEMBER_REQUESTS;
}
