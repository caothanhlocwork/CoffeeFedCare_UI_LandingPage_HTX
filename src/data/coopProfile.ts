import { readStorage, writeStorage } from '../services/storage';

export interface CoopProfile {
  name: string;
  taxCode: string;
  phone: string;
  email: string;
  specialty: string;
  membershipCriteria: string;
  address: string;
  latitude: string;
  longitude: string;
  updatedAt: string;
  logoUrl?: string;
}

const STORAGE_KEY = 'coffeefed_coop_profile_v1';

export const DEFAULT_COOP_PROFILE: CoopProfile = {
  name: 'HTX Cà phê Hòa Phú',
  taxCode: '5801456789',
  phone: '0263 3838 268',
  email: 'lienhe@htxcaphehoaphu.vn',
  specialty:
    'Trồng, chế biến và liên kết tiêu thụ cà phê Arabica.\nGiống chủ lực: Catimor, Bourbon tại vùng Cầu Đất.',
  membershipCriteria:
    'Có vùng trồng tại địa phương; cam kết canh tác bền vững,\nghi chép nhật ký và tuân thủ điều lệ hợp tác xã.',
  address: 'Thôn Trường Thọ, xã Trạm Hành, Đà Lạt, Lâm Đồng',
  latitude: '11.8669',
  longitude: '108.5683',
  updatedAt: '12/11/2026 lúc 09:30',
};

/**
 * Load persisted cooperative profile with safe fallback to Figma defaults.
 */
export function loadCoopProfile(): CoopProfile {
  const parsed = readStorage<Partial<CoopProfile> | null>(STORAGE_KEY, null);
  if (!parsed) return DEFAULT_COOP_PROFILE;
  return { ...DEFAULT_COOP_PROFILE, ...parsed };
}

/**
 * Persist updated cooperative profile to localStorage.
 */
export function saveCoopProfile(profile: CoopProfile): void {
  writeStorage(STORAGE_KEY, profile);
}
