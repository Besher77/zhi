import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "./contexts/LanguageContext";
import { CartProvider } from "./contexts/CartContext";
import { AuthProvider } from "./contexts/AuthContext";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { AuthDialog } from "./components/AuthDialog";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { DeliveryAddressModal } from "./components/DeliveryAddressModal";
import { ShopEntryGate } from "./components/features/ShopEntryGate";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import AdminDashboard from "@/pages/Admin";
import MyOrdersPage from "@/pages/MyOrders";
import MyAddressesPage from "@/pages/MyAddresses";
import MyPaymentMethodsPage from "@/pages/MyPaymentMethods";
import ProfilePage from "@/pages/Profile";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/my-orders/:orderId" component={MyOrdersPage} />
      <Route path="/my-orders" component={MyOrdersPage} />
      <Route path="/my-addresses" component={MyAddressesPage} />
      <Route path="/my-payment-methods" component={MyPaymentMethodsPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
                <ShopEntryGate />
              </WouterRouter>
              <CartDrawer />
              <DeliveryAddressModal />
              <CheckoutModal />
              <ProductDetailModal />
              <AuthDialog />
              <Toaster />
            </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
