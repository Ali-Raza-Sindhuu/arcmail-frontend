import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Overview from './pages/Overview.jsx'
import Inbox from './pages/Inbox.jsx'
import Jobs from './pages/Jobs.jsx'
import AppShell from './components/AppShell.jsx'
import Toaster from './components/Toaster.jsx'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signin" element={<Auth mode="signin" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/jobs" element={<Jobs />} />
          </Route>
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </MotionConfig>
  )
}
