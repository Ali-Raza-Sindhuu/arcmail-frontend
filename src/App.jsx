import { Suspense, lazy } from 'react'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Toaster from './components/Toaster.jsx'

// Everything behind the home page is loaded when somebody goes there.
const Auth = lazy(() => import('./pages/Auth.jsx'))
const Legal = lazy(() => import('./pages/Legal.jsx'))
const AppShell = lazy(() => import('./components/AppShell.jsx'))
const Overview = lazy(() => import('./pages/Overview.jsx'))
const Ask = lazy(() => import('./pages/Ask.jsx'))
const Inbox = lazy(() => import('./pages/Inbox.jsx'))
const Priority = lazy(() => import('./pages/Priority.jsx'))
const Categories = lazy(() => import('./pages/Categories.jsx'))
const Tasks = lazy(() => import('./pages/Tasks.jsx'))
const Replies = lazy(() => import('./pages/Replies.jsx'))
const Jobs = lazy(() => import('./pages/Jobs.jsx'))
const Rules = lazy(() => import('./pages/Rules.jsx'))
const Activity = lazy(() => import('./pages/Activity.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<Auth mode="signin" />} />
            <Route path="/signup" element={<Auth mode="signup" />} />
            <Route path="/privacy" element={<Legal page="privacy" />} />
            <Route path="/terms" element={<Legal page="terms" />} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<Overview />} />
              <Route path="/ask" element={<Ask />} />
              <Route path="/inbox" element={<Inbox />} />
              <Route path="/priority" element={<Priority />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/replies" element={<Replies />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/rules" element={<Rules />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="/login" element={<Navigate to="/signin" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Toaster />
    </MotionConfig>
  )
}
