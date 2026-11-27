import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoopInfoViewPage } from './pages/CoopInfoViewPage';
import { CoopInfoEditPage } from './pages/CoopInfoEditPage';
import { AccountSecurityPage } from './pages/AccountSecurityPage';
import { MembersListPage } from './pages/MembersListPage';
import { MemberProfilePage } from './pages/MemberProfilePage';
import { MemberZonesPage } from './pages/MemberZonesPage';
import { MemberActivityPage } from './pages/MemberActivityPage';
import { ZonesMapPage } from './pages/zones/ZonesMapPage';
import { ZoneDiaryStatsPage } from './pages/zones/ZoneDiaryStatsPage';
import { ZoneDiaryDetailPage } from './pages/zones/ZoneDiaryDetailPage';
import { MemberRequestsPage } from './pages/requests/MemberRequestsPage';
import { MemberRequestFullDetailPage } from './pages/requests/MemberRequestFullDetailPage';
import { HealthChecksListPage } from './pages/health/HealthChecksListPage';
import { HealthCheckDetailPage } from './pages/health/HealthCheckDetailPage';
import { DiseaseAlertsListPage } from './pages/alerts/DiseaseAlertsListPage';
import { DiseaseAlertDetailPage } from './pages/alerts/DiseaseAlertDetailPage';
import { KnowledgeLibraryPage } from './pages/knowledge/KnowledgeLibraryPage';
import { KnowledgeGuideDetailPage } from './pages/knowledge/KnowledgeGuideDetailPage';
import { AiModelsPage } from './pages/ai-models/AiModelsPage';
import { AiTrainingRoundDetailPage } from './pages/ai-models/AiTrainingRoundDetailPage';
import { AiModelVersionDetailPage } from './pages/ai-models/AiModelVersionDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* HTX Portal Routes */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/settings" element={<CoopInfoViewPage />} />
        <Route path="/settings/edit" element={<CoopInfoEditPage />} />
        <Route path="/settings/account" element={<AccountSecurityPage />} />

        {/* Member Management Routes (5 Screens) */}
        <Route path="/members" element={<MembersListPage />} />
        <Route path="/members/:id" element={<MemberProfilePage />} />
        <Route path="/members/:id/zones" element={<MemberZonesPage />} />
        <Route path="/members/:id/activity" element={<MemberActivityPage />} />

        {/* Zones Module (3 Screens) */}
        <Route path="/zones" element={<ZonesMapPage />} />
        <Route path="/zones/:zoneId" element={<ZoneDiaryStatsPage />} />
        <Route path="/zones/:zoneId/diaries/:diaryId" element={<ZoneDiaryDetailPage />} />

        {/* Member Join Requests Module (3 Screens) */}
        <Route path="/member-requests" element={<MemberRequestsPage />} />
        <Route path="/member-requests/:requestId" element={<MemberRequestFullDetailPage />} />

        {/* Health Checks Module (2 Screens) */}
        <Route path="/health-checks" element={<HealthChecksListPage />} />
        <Route path="/health-checks/:checkId" element={<HealthCheckDetailPage />} />

        {/* Disease Alerts Module (2 Screens) */}
        <Route path="/alerts" element={<DiseaseAlertsListPage />} />
        <Route path="/alerts/:alertId" element={<DiseaseAlertDetailPage />} />

        {/* Knowledge Library Module (4 Screens) */}
        <Route path="/knowledge" element={<KnowledgeLibraryPage />} />
        <Route path="/knowledge/:articleId" element={<KnowledgeGuideDetailPage />} />

        {/* AI & Federated Models Module (Main + Interactive Subpages) */}
        <Route path="/ai-models" element={<AiModelsPage />} />
        <Route path="/ai-models/rounds/:roundId" element={<AiTrainingRoundDetailPage />} />
        <Route path="/ai-models/models/:versionId" element={<AiModelVersionDetailPage />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
