import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import { ProductsProvider } from "./Context/ProductContext"
import { GenreProvider } from "./Context/GenreContext"
import { NewArrivalsProvider } from "./Context/NewArrivalContext"
import { ToastContextProvider } from './Context/ToastContext';
import { SearchBarContextProvider } from './Context/SearchBarContext'

import { AuthProvider } from './Context/AuthContext';
import { WishlistProvider } from './Context/WishlistContext';
import { CartProvider } from './Context/CartContext';
import { OrdersProvider } from './Context/OrdersContext'
import { LanguageProvider } from './Context/LanguageContext';
import { ThemeProvider } from './Context/ThemeContext';
import { DeliveryAuthProvider } from './Context/DeliveryAuthContext';


export { useProductAvailable } from "./Context/ProductContext"
export { useGenre } from "./Context/GenreContext"
export { useNewArrivals } from "./Context/NewArrivalContext"
export { useToast } from './Context/ToastContext';
export { useSearchBar } from "./Context/SearchBarContext"

export { useAuth as useUserLogin } from './Context/AuthContext';
export { useWishlistContext as useWishlist } from './Context/WishlistContext';
export { useCartContext as useCart } from './Context/CartContext';
export { useOrdersContext as useOrders } from "./Context/OrdersContext";
export { useLanguage } from './Context/LanguageContext';
export { useTheme } from './Context/ThemeContext';


export { Navbar } from "./Components/Navbar/Navbar"
export { GenreCard } from './Components/GenreCard/GenreCard'
export { NewArrivals } from "./Components/NewArrivals/NewArrivals"
export { ProductCard } from "./Components/ProductCard/ProductCard"
export { HorizontalProductCard } from "./Components/HorizontalProductCard/HorizontalProductCard"
export { Footer } from "./Components/Footer/Footer"
export { Sidebar } from './Components/Sidebar/Sidebar'
export { Toast } from './Components/Toast/Toast'
export { ShoppingBill } from './Components/ShoppingBill/ShoppingBill'
export { WishlistProductCard } from './Components/WishlistProductCard/WishlistProductCard'
export { ProductOrderCard } from './Components/ProductOrderCard/ProductOrderCard'
export { Pagination } from './Components/Pagination/Pagination'
export { BottomNav } from './Components/BottomNav/BottomNav'
export { DeliveryProtectedRoute } from './Components/DeliveryProtectedRoute'


export { Home } from "./Pages/Home/Home"
export { Login } from "./Pages/AuthenticationPages/Login"
export { Signup } from "./Pages/AuthenticationPages/Signup"
export { ProductPage } from "./Pages/ProductPage/ProductPage"
export { Shop } from "./Pages/Shop/Shop"
export { Wishlist } from "./Pages/Wishlist/Wishlist"
export { Cart } from "./Pages/Cart/Cart"
export { Orders } from "./Pages/Orders/Orders"
export { TrackOrder } from "./Pages/Orders/TrackOrder"
export { Checkout } from "./Pages/Checkout/Checkout"
export { Rentals } from "./Pages/Rentals/Rentals"
export { Reader } from "./Pages/Reader/Reader"
export { Profile } from "./Pages/Profile/Profile"
export { NotFound } from "./Pages/NotFound/NotFound"
export { AdminDashboard } from "./Pages/Admin/AdminDashboard"
export { AdminBooks } from "./Pages/Admin/AdminBooks"
export { AdminOrders } from "./Pages/Admin/AdminOrders"
export { AdminRentals } from "./Pages/Admin/AdminRentals"
export { AdminDelivery } from "./Pages/Admin/AdminDelivery"
export { AdminPricing } from "./Pages/Admin/AdminPricing"
export { DeliveryLogin } from "./Pages/DeliveryPartner/DeliveryLogin"
export { DeliveryDashboard } from "./Pages/DeliveryPartner/DeliveryDashboard"


ReactDOM.render(
  <React.StrictMode>
    <LanguageProvider>
      <ThemeProvider>
        <DeliveryAuthProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>
                <OrdersProvider>
                  <ToastContextProvider>
                    <NewArrivalsProvider>
                      <GenreProvider>
                        <ProductsProvider>
                          <SearchBarContextProvider>
                            <App/>
                          </SearchBarContextProvider>
                        </ProductsProvider>
                      </GenreProvider>
                    </NewArrivalsProvider>
                  </ToastContextProvider>
                </OrdersProvider>
              </CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </DeliveryAuthProvider>
      </ThemeProvider>

    </LanguageProvider>
  </React.StrictMode>,
  document.getElementById('root')
);
