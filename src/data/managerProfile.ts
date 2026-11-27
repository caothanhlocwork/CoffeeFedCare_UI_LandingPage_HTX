import { readStorage, writeStorage } from '../services/storage';

export interface ManagerProfile {
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
}

const STORAGE_KEY = 'coffeefed_manager_profile_v1';

export const DEFAULT_MANAGER_PROFILE: ManagerProfile = {
  fullName: 'Nguyễn Văn Hùng',
  email: 'hung.nguyen@htxcaphehoaphu.vn',
  phone: '0912 345 678',
};

/**
 * Load persisted manager account profile with safe fallback to defaults.
 */
export function loadManagerProfile(): ManagerProfile {
  const parsed = readStorage<Partial<ManagerProfile> | null>(STORAGE_KEY, null);
  if (!parsed) return DEFAULT_MANAGER_PROFILE;
  return { ...DEFAULT_MANAGER_PROFILE, ...parsed };
}

/**
 * Persist updated manager account profile to localStorage.
 */
export function saveManagerProfile(profile: ManagerProfile): void {
  writeStorage(STORAGE_KEY, profile);
}
