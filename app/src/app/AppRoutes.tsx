import { Suspense, lazy } from 'react'
import { Route, Routes, Navigate } from 'react-router'
import AuthProvider from '../state/AuthProvider'
import Layout from './Layout'

// Every screen is its own chunk, so the first visit downloads Home and not the whole app.
const Home = lazy(() => import('../pages/Home'))
const Explore = lazy(() => import('../pages/Explore'))
const NotFound = lazy(() => import('../pages/NotFound'))
const Privacy = lazy(() => import('../pages/Privacy'))
const Quiz = lazy(() => import('../pages/Quiz'))
const Results = lazy(() => import('../pages/Results'))
const Stage2 = lazy(() => import('../pages/Stage2'))
const TrackDetail = lazy(() => import('../pages/TrackDetail'))
const AccountPage = lazy(() => import('../pages/masar/AccountPage'))
const AdminOpportunitiesPage = lazy(() => import('../pages/masar/AdminOpportunitiesPage'))
const CardPage = lazy(() => import('../pages/masar/CardPage'))
const MasarRoot = lazy(() => import('../pages/masar/MasarRoot'))
const ModulePage = lazy(() => import('../pages/masar/ModulePage'))
const PathPage = lazy(() => import('../pages/masar/PathPage'))
const PathsList = lazy(() => import('../pages/masar/PathsList'))
const ProgressPage = lazy(() => import('../pages/masar/ProgressPage'))
const RadarPage = lazy(() => import('../pages/masar/RadarPage'))
const ResetPasswordPage = lazy(() => import('../pages/masar/ResetPasswordPage'))

/** One URL per screen (the prototype had none). */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthProvider><Layout /></AuthProvider>}>
        <Route
          index
          element={
            <Suspense fallback={null}>
              <Home />
            </Suspense>
          }
        />
        <Route path="explore" element={<Suspense fallback={null}><Explore /></Suspense>} />
        <Route path="tracks/:trackId" element={<Suspense fallback={null}><TrackDetail /></Suspense>} />
        <Route path="discover" element={<Suspense fallback={null}><Quiz /></Suspense>} />
        <Route path="results" element={<Suspense fallback={null}><Results /></Suspense>} />
        <Route path="results/narrow" element={<Suspense fallback={null}><Stage2 /></Suspense>} />
        <Route path="privacy" element={<Suspense fallback={null}><Privacy /></Suspense>} />
        <Route element={<Suspense fallback={null}><MasarRoot /></Suspense>}>
          <Route path="paths" element={<PathsList />} />
          <Route path="paths/:trackId" element={<PathPage />} />
          <Route path="cards/:cardId" element={<CardPage />} />
          <Route path="modules/:moduleId" element={<ModulePage />} />
          <Route path="dashboard" element={<ProgressPage />} />
          <Route path="opportunities" element={<RadarPage />} />
          <Route path="admin/opportunities" element={<AdminOpportunitiesPage />} />
          <Route path="progress" element={<Navigate to="/dashboard" replace />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
      </Route>
    </Routes>
  )
}
