import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth } from './components/AuthProvider.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import FoodDetails from './pages/FoodDetails.jsx'
import GetStarted from './pages/GetStarted.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import NutritionFacts from './pages/NutritionFacts.jsx'
import SignUp from './pages/SignUp.jsx'
import StallDetails from './pages/StallDetails.jsx'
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
          {/* Not GuestOnly: verifying the reset code signs the user in mid-flow. */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/stall/:id" element={<RequireAuth><StallDetails /></RequireAuth>} />
          <Route path="/stall/:id/food/:foodId" element={<RequireAuth><FoodDetails /></RequireAuth>} />
          <Route
            path="/stall/:id/food/:foodId/nutrition"
            element={<RequireAuth><NutritionFacts /></RequireAuth>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
