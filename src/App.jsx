import './App.css';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { 
  Navbar, 
  BottomNav,
  Toast,

  Home,
  Shop, 
  ProductPage,
  Login,
  Signup,
  Wishlist,
  Cart,
  Orders,
  TrackOrder,
  Checkout,
  Rentals,
  Reader,
  Profile,
  NotFound,
  AdminDashboard,
  AdminBooks,
  AdminOrders,
  AdminRentals,
  AdminDelivery,
  AdminPricing,
  DeliveryLogin,
  DeliveryDashboard,
  DeliveryProtectedRoute
} from "./index"
import { ProtectedRoute } from "./Components/ProtectedRoute"

function AppContent() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');
  const isDeliveryPath = location.pathname.startsWith('/delivery');

  return (
    <div className="App">
      {!isAdminPath && !isDeliveryPath && <Navbar/>}
      <Routes>
        <Route path="/"         exact element={<Home/>} />
        {/* ... other user routes ... */}
        <Route path="/shop"     exact element={<Shop/>} />
        <Route path="/shop/:id"       element={<ProductPage/>} />
        <Route path="/login"          element={<Login/>} />
        <Route path="/signup"         element={<Signup/>} />
        
        <Route path="/wishlist" element={
          <ProtectedRoute>
            <Wishlist/>
          </ProtectedRoute>
        } />
        
        <Route path="/cart" element={
          <ProtectedRoute>
            <Cart/>
          </ProtectedRoute>
        } />
        
        <Route path="/orders" element={
          <ProtectedRoute>
            <Orders/>
          </ProtectedRoute>
        } />

        <Route path="/orders/:orderId/track" element={
          <ProtectedRoute>
            <TrackOrder/>
          </ProtectedRoute>
        } />

        <Route path="/checkout" element={
          <ProtectedRoute>
            <Checkout/>
          </ProtectedRoute>
        } />

        <Route path="/rentals" element={
          <ProtectedRoute>
            <Rentals/>
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile/>
          </ProtectedRoute>
        } />

        <Route path="/reader/:id" element={
          <ProtectedRoute>
            <Reader/>
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard/>
          </ProtectedRoute>
        } />

        <Route path="/admin/books" element={
          <ProtectedRoute adminOnly={true}>
            <AdminBooks/>
          </ProtectedRoute>
        } />

        <Route path="/admin/orders" element={
          <ProtectedRoute adminOnly={true}>
            <AdminOrders/>
          </ProtectedRoute>
        } />

        <Route path="/admin/rentals" element={
          <ProtectedRoute adminOnly={true}>
            <AdminRentals/>
          </ProtectedRoute>
        } />

        <Route path="/admin/delivery" element={
          <ProtectedRoute adminOnly={true}>
            <AdminDelivery/>
          </ProtectedRoute>
        } />

        <Route path="/admin/pricing" element={
          <ProtectedRoute adminOnly={true}>
            <AdminPricing/>
          </ProtectedRoute>
        } />

        {/* Delivery Partner Routes */}
        <Route path="/delivery/login" element={<DeliveryLogin />} />
        <Route path="/delivery/dashboard" element={
          <DeliveryProtectedRoute>
            <DeliveryDashboard />
          </DeliveryProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAdminPath && !isDeliveryPath && <BottomNav />}
      <Toast position="bottom-right"/>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
