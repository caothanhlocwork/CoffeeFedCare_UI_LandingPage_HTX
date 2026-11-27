export const ROUTES = {
  dashboard: '/dashboard',
  members: {
    list: '/members',
    profile: (id: string) => `/members/${encodeURIComponent(id)}`,
    zones: (id: string) => `/members/${encodeURIComponent(id)}/zones`,
    activity: (id: string) => `/members/${encodeURIComponent(id)}/activity`,
  },
  zones: {
    list: '/zones',
    withPlot: (zoneId: string) => `/zones?plot=${encodeURIComponent(zoneId)}`,
    detail: (zoneId: string) => `/zones/${encodeURIComponent(zoneId)}`,
    diaryDetail: (zoneId: string, diaryId: string) =>
      `/zones/${encodeURIComponent(zoneId)}/diaries/${encodeURIComponent(diaryId)}`,
  },
  requests: {
    list: '/member-requests',
    preview: (requestId: string) => `/member-requests?selected=${encodeURIComponent(requestId)}`,
    detail: (requestId: string) => `/member-requests/${encodeURIComponent(requestId)}`,
  },
  healthChecks: {
    list: '/health-checks',
    forZone: (zoneId: string) => `/health-checks?zone=${encodeURIComponent(zoneId)}`,
    detail: (checkId: string) => `/health-checks/${encodeURIComponent(checkId)}`,
  },
  alerts: {
    list: '/alerts',
    forZone: (zoneId: string) => `/alerts?zone=${encodeURIComponent(zoneId)}`,
    detail: (alertId: string) => `/alerts/${encodeURIComponent(alertId)}`,
  },
  knowledge: {
    list: '/knowledge',
    page: (pageNum: number) => `/knowledge?page=${pageNum}`,
    article: (articleId: string, step?: number) =>
      step && step > 1
        ? `/knowledge/${encodeURIComponent(articleId)}?step=${step}`
        : `/knowledge/${encodeURIComponent(articleId)}`,
  },
  aiModels: {
    list: '/ai-models',
    round: (roundId: string) => `/ai-models/rounds/${encodeURIComponent(roundId)}`,
    version: (versionId: string) => `/ai-models/models/${encodeURIComponent(versionId)}`,
  },
  settings: '/settings',
} as const;
