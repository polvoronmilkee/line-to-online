import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, GuestOnly, RequireAuth, RequireCustomer } from './components/AuthProvider.jsx'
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
              <Route path="/profile" element={<RequireCustomer><CustomerProfile /></RequireCustomer>} />
              <Route path="/stalls" element={<RequireCustomer><StallList /></RequireCustomer>} />
              <Route path="/cart" element={<RequireCustomer><Cart /></RequireCustomer>} />
              <Route path="/checkout/:stallId" element={<RequireCustomer><Checkout /></RequireCustomer>} />
              <Route path="/orders" element={<RequireCustomer><MyOrders /></RequireCustomer>} />
              <Route path="/favorites" element={<RequireCustomer><Favorites /></RequireCustomer>} />
              <Route path="/notifications" element={<RequireCustomer><Notifications /></RequireCustomer>} />
              <Route path="/orders/:orderId" element={<RequireCustomer><OrderTracking /></RequireCustomer>} />
              <Route path="/theme" element={<RequireCustomer><ThemeSettings /></RequireCustomer>} />
              <Route path="/search" element={<RequireCustomer><Search /></RequireCustomer>} />
              <Route path="/category/:categoryId" element={<RequireCustomer><CategoryDishes /></RequireCustomer>} />
              <Route path="/stall/:id" element={<RequireCustomer><StallDetails /></RequireCustomer>} />
              <Route path="/stall/:id/food/:foodId" element={<RequireCustomer><FoodDetails /></RequireCustomer>} />
              <Route
                path="/stall/:id/food/:foodId/nutrition"
                element={<RequireCustomer><NutritionFacts /></RequireCustomer>}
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
