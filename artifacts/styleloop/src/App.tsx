import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import TryOnStudio from "@/pages/TryOnStudio";
import Register from "@/pages/Register";
import Sell from "@/pages/Sell";
import Dashboard from "@/pages/Dashboard";
import Cart from "@/pages/Cart";
import Investments from "@/pages/Investments";
import Loyalty from "@/pages/Loyalty";
import Referrals from "@/pages/Referrals";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={Products} />
      <Route path="/tryon/:productId" component={TryOnStudio} />
      <Route path="/register" component={Register} />
      <Route path="/sell" component={Sell} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/cart" component={Cart} />
      <Route path="/investments" component={Investments} />
      <Route path="/loyalty" component={Loyalty} />
      <Route path="/referrals" component={Referrals} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;