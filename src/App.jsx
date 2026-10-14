import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth } from './components/AuthProvider.jsx'
import VendorLayout from './components/vendor/VendorLayout.jsx'
import CategoryDishes from './pages/CategoryDishes.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import FoodDetails from './pages/FoodDetails.jsx'
import GetStarted from './pages/GetStarted.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import NutritionFacts from './pages/NutritionFacts.jsx'
import Search from './pages/Search.jsx'
import SignUp from './pages/SignUp.jsx'
import StallDetails from './pages/StallDetails.jsx'
import StallList from './pages/StallList.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import StallProfilePage from './pages/vendor/StallProfile.jsx'
import StallSetupPage from './pages/vendor/StallSetup.jsx'
import Analytics from './pages/vendor/Analytics.jsx'
import BusinessHours from './pages/vendor/BusinessHours.jsx'
import ComingSoon from './pages/vendor/ComingSoon.jsx'
import Inventory from './pages/vendor/Inventory.jsx'
import ItemDetails from './pages/vendor/ItemDetails.jsx'
import LowStock from './pages/vendor/LowStock.jsx'
import Menu from './pages/vendor/Menu.jsx'
import Overview from './pages/vendor/Overview.jsx'
import StallCustomization from './pages/vendor/StallCustomization.jsx'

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
          <Route path="/stalls" element={<RequireAuth><StallList /></RequireAuth>} />
          <Route path="/search" element={<RequireAuth><Search /></RequireAuth>} />
          <Route path="/category/:categoryId" element={<RequireAuth><CategoryDishes /></RequireAuth>} />
          <Route path="/stall/:id" element={<RequireAuth><StallDetails /></RequireAuth>} />
          <Route path="/stall/:id/food/:foodId" element={<RequireAuth><FoodDetails /></RequireAuth>} />
          <Route
            path="/stall/:id/food/:foodId/nutrition"
            element={<RequireAuth><NutritionFacts /></RequireAuth>}
          />
          <Route path="/vendor/profile" element={<RequireAuth><StallProfilePage /></RequireAuth>} />
          <Route path="/vendor/setup" element={<RequireAuth><StallSetupPage /></RequireAuth>} />
          <Route path="/vendor" element={<RequireAuth><VendorLayout /></RequireAuth>}>
            <Route index element={<Overview />} />
            <Route path="menu" element={<Menu />} />
            <Route path="menu/:itemId" element={<Menu />} />
            <Route path="menu/:itemId/details" element={<ItemDetails />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="low-stock" element={<LowStock />} />
            <Route path="hours" element={<BusinessHours />} />
            <Route path="stall" element={<StallCustomization />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="orders" element={<ComingSoon title="Orders" />} />
            <Route path="customers" element={<ComingSoon title="Customers" />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
