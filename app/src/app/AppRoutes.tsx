import { Route, Routes } from 'react-router'
import Dashboard from '../pages/Dashboard'
import Explore from '../pages/Explore'
import Home from '../pages/Home'
import LabPlayer from '../pages/LabPlayer'
import Labs from '../pages/Labs'
import NotFound from '../pages/NotFound'
import Opportunities from '../pages/Opportunities'
import Quiz from '../pages/Quiz'
import Results from '../pages/Results'
import Roadmap from '../pages/Roadmap'
import TrackDetail from '../pages/TrackDetail'
import AccountPage from '../pages/masar/AccountPage'
import CardPage from '../pages/masar/CardPage'
import MasarRoot from '../pages/masar/MasarRoot'
import ModulePage from '../pages/masar/ModulePage'
import PathPage from '../pages/masar/PathPage'
import PathsList from '../pages/masar/PathsList'
import ProgressPage from '../pages/masar/ProgressPage'
import ResetPasswordPage from '../pages/masar/ResetPasswordPage'
import Layout from './Layout'

/** One URL per screen (the prototype had none). */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="tracks/:trackId" element={<TrackDetail />} />
        <Route path="discover" element={<Quiz />} />
        <Route path="results" element={<Results />} />
        <Route path="labs" element={<Labs />} />
        <Route path="labs/networking" element={<LabPlayer />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="roadmap/:trackId" element={<Roadmap />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route element={<MasarRoot />}>
          <Route path="paths" element={<PathsList />} />
          <Route path="paths/:trackId" element={<PathPage />} />
          <Route path="cards/:cardId" element={<CardPage />} />
          <Route path="modules/:moduleId" element={<ModulePage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
