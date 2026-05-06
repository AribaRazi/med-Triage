import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ActivitySquare, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

import { LandingPage } from "@/pages/LandingPage";
import { PatientPortal } from "@/pages/PatientPortal";
import { PhysicianDashboard } from "@/pages/PhysicianDashboard";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppNavbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="flex h-16 items-center px-4 md:px-6 max-w-[1600px] mx-auto">
        <Link href="/" className="flex items-center gap-2 mr-8 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
            <ActivitySquare className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            MedTriage <span className="text-primary">AI</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/app"
            className={cn(
              "px-4 py-2 rounded-lg transition-all duration-200",
              location === "/app"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            Patient Portal
          </Link>
          <Link
            href="/physician"
            className={cn(
              "px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2",
              location === "/physician"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Stethoscope className="w-4 h-4" />
            Physician Dashboard
          </Link>
        </nav>

        <div className="ml-auto">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-2">
            ← Home
          </Link>
        </div>
      </div>
    </header>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <AppNavbar />
      <main className="flex-1 w-full">{children}</main>
    </div>
  );
}

function Router() {
  const [location] = useLocation();
  const isLanding = location === "/";

  if (isLanding) {
    return <LandingPage />;
  }

  return (
    <AppShell>
      <Switch>
        <Route path="/app" component={PatientPortal} />
        <Route path="/physician" component={PhysicianDashboard} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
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
