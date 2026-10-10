import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth } from './components/AuthProvider.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import GetStarted from './pages/GetStarted.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import MenuItemForm from './pages/vendor/MenuItemForm.jsx'
import MenuManagement from './pages/vendor/MenuManagement.jsx'
import StallProfilePage from './pages/vendor/StallProfile.jsx'
import StallSetupPage from './pages/vendor/StallSetup.jsx'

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
          {/* Not GuestOnly: verifying the reset code signs the user in mid-flow. */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/vendor/profile" element={<RequireAuth><StallProfilePage /></RequireAuth>} />
          <Route path="/vendor/setup" element={<RequireAuth><StallSetupPage /></RequireAuth>} />
          <Route path="/vendor/menu" element={<RequireAuth><MenuManagement /></RequireAuth>} />
          <Route path="/vendor/menu/new" element={<RequireAuth><MenuItemForm /></RequireAuth>} />
          <Route path="/vendor/menu/:id" element={<RequireAuth><MenuItemForm /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
