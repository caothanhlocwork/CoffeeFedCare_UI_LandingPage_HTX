/**
 * Centralized service layer boundary for HTX Portal persistence and domain stores.
 * Future REST/GraphQL client integrations should replace the store adapters below
 * without changing UI component imports.
 */
export * from './storage';
export * as aiModelsStore from '../data/aiModelsData';
export * as alertsStore from '../data/alertsData';
export * as coopProfileStore from '../data/coopProfile';
export * as dashboardStore from '../data/dashboardData';
export * as healthChecksStore from '../data/healthChecksData';
export * as knowledgeStore from '../data/knowledgeData';
export * as managerProfileStore from '../data/managerProfile';
export * as memberRequestsStore from '../data/memberRequestsData';
export * as membersStore from '../data/membersData';
export * as zonesStore from '../data/zonesData';
