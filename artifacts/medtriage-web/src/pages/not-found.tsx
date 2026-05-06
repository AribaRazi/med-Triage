import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center bg-card p-8 rounded-2xl border border-border shadow-lg max-w-md w-full mx-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h1 className="text-2xl font-display font-bold text-foreground mb-2">404 - Page Not Found</h1>
        <p className="text-muted-foreground mb-6">The clinical page you are looking for does not exist or has been moved.</p>
        <Link href="/" className="inline-block px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors">
          Return to Portal
        </Link>
      </div>
    </div>
  );
}
