import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth } from './components/AuthProvider.jsx'
import CartProvider from './components/customer/CartProvider.jsx'
import NotificationsProvider from './components/NotificationsProvider.jsx'
import ThemeSync from './components/ThemeSync.jsx'
import VendorLayout from './components/vendor/VendorLayout.jsx'
import Cart from './pages/Cart.jsx'
import CategoryDishes from './pages/CategoryDishes.jsx'
import Checkout from './pages/Checkout.jsx'
import Favorites from './pages/Favorites.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import FoodDetails from './pages/FoodDetails.jsx'
import GetStarted from './pages/GetStarted.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyOrders from './pages/MyOrders.jsx'
import Notifications from './pages/Notifications.jsx'
import NutritionFacts from './pages/NutritionFacts.jsx'
import OrderTracking from './pages/OrderTracking.jsx'
import Search from './pages/Search.jsx'
import SignUp from './pages/SignUp.jsx'
import StallDetails from './pages/StallDetails.jsx'
import StallList from './pages/StallList.jsx'
import ThemeSettings from './pages/ThemeSettings.jsx'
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
import Orders from './pages/vendor/Orders.jsx'
import Overview from './pages/vendor/Overview.jsx'
import VendorNotifications from './pages/vendor/VendorNotifications.jsx'
import VendorTheme from './pages/vendor/VendorTheme.jsx'
import StallCustomization from './pages/vendor/StallCustomization.jsx'
import AllergenProvider from './components/customer/AllergenProvider.jsx'
import CustomerProfile from './pages/CustomerProfile.jsx'


export default function App() {
  return (
    <AuthProvider>
      <AllergenProvider>
      <CartProvider>
        <BrowserRouter>
          <ThemeSync />
          <NotificationsProvider>
            <Routes>
              <Route path="/" element={<GuestOnly><GetStarted /></GuestOnly>} />
              {/* Login redirects logged-in users itself, after its role check. */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<GuestOnly><SignUp /></GuestOnly>} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              {/* Not GuestOnly: verifying the reset code signs the user in mid-flow. */}
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/home" element={<RequireAuth><Home /></RequireAuth>} />
              <Route path="/profile" element={<RequireAuth><CustomerProfile /></RequireAuth>} />
              <Route path="/stalls" element={<RequireAuth><StallList /></RequireAuth>} />
              <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
              <Route path="/checkout/:stallId" element={<RequireAuth><Checkout /></RequireAuth>} />
              <Route path="/orders" element={<RequireAuth><MyOrders /></RequireAuth>} />
              <Route path="/favorites" element={<RequireAuth><Favorites /></RequireAuth>} />
              <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
              <Route path="/orders/:orderId" element={<RequireAuth><OrderTracking /></RequireAuth>} />
              <Route path="/theme" element={<RequireAuth><ThemeSettings /></RequireAuth>} />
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
                <Route path="orders" element={<Orders />} />
                <Route path="notifications" element={<VendorNotifications />} />
                <Route path="theme" element={<VendorTheme />} />
                <Route path="customers" element={<ComingSoon title="Customers" />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </NotificationsProvider>
        </BrowserRouter>
      </CartProvider>
      </AllergenProvider>
    </AuthProvider>
  )
}
