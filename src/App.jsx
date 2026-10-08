import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth } from './components/AuthProvider.jsx'
import GetStarted from './pages/GetStarted.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GuestOnly><GetStarted /></GuestOnly>} />
          {/* Login redirects logged-in users itself, after its role check. */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<GuestOnly><SignUp /></GuestOnly>} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
