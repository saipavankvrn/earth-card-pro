import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sprout,
  CheckCircle2,
  ChevronRight,
  FlaskConical,
  LineChart,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/soil/Logo";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div
      className="flex min-h-screen flex-col bg-background"
      style={{ backgroundColor: "#fcfbf8" }}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link to="/register" className="flex items-center gap-1">
                Get Started
                <ChevronRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 py-16 text-center sm:px-6 lg:py-24">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/8 px-3 py-1 text-xs font-semibold text-success">
            <Sprout className="size-3.5" />
            Empowering Modern Agriculture
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Understand Your Soil. <span className="text-primary">Improve Your Farm.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg">
            Digitally manage soil-test results, understand soil health, and receive actionable,
            crop-specific recommendations to optimize your agricultural outputs.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Button size="lg" asChild>
              <Link to="/register">Create Free Account</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">Access Workspace</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Explanation & Features */}
      <section className="border-t border-border bg-card px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Digitizing Soil Health Management</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              SoilSmart bridges the gap between laboratory chemical analysis and daily farm
              management decisions.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="space-y-3 rounded-xl border border-border p-6 shadow-xs">
              <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <FlaskConical className="size-6 text-primary" />
              </span>
              <h3 className="text-lg font-bold">Lab Sample Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Follow your soil samples from initial collection to laboratory analysis and report
                publication.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="space-y-3 rounded-xl border border-border p-6 shadow-xs">
              <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <LineChart className="size-6 text-primary" />
              </span>
              <h3 className="text-lg font-bold">Soil Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Monitor dynamic nutrient status changes (N, P, K, pH) through beautiful, interactive
                time-series charts.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="space-y-3 rounded-xl border border-border p-6 shadow-xs">
              <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Sprout className="size-6 text-primary" />
              </span>
              <h3 className="text-lg font-bold">Fertilizer Advice</h3>
              <p className="text-sm text-muted-foreground">
                Receive customized recommendations based on configured agricultural rules to boost
                farm productivity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-12">
          <h2 className="text-center text-3xl font-bold tracking-tight">How it Works</h2>
          <div className="grid gap-8 md:grid-cols-3 text-center">
            <div className="space-y-2">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                1
              </div>
              <h3 className="font-semibold">Submit Soil Sample</h3>
              <p className="text-sm text-muted-foreground">
                Register your fields and submit physical soil samples to registered testing
                laboratories.
              </p>
            </div>
            <div className="space-y-2">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                2
              </div>
              <h3 className="font-semibold">Laboratory Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Technicians analyze chemical properties and publish results directly to the secure
                cloud portal.
              </p>
            </div>
            <div className="space-y-2">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                3
              </div>
              <h3 className="font-semibold">Access Digital Cards</h3>
              <p className="text-sm text-muted-foreground">
                Review your digital Soil Health Card, visualize trends, and retrieve personalized
                crop suggestions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role callouts */}
      <section className="border-t border-border bg-card px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Tailored Workspaces</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Different views custom-tailored for each agricultural stakeholder.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-border p-6 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg text-primary">
                <Sprout className="size-5" /> Farmers
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Field tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Digital Health Cards
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> AI-powered crop advice
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-border p-6 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg text-primary">
                <FlaskConical className="size-5" /> Laboratories
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Sample queue management
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Parameter inputs
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Report generations
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-border p-6 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg text-primary">
                <ShieldCheck className="size-5" /> Administrators
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> User auditing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Laboratory registries
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-success" /> Global statistics
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border bg-card/60 px-4 py-8 text-center text-xs text-muted-foreground sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SoilSmart. All rights reserved.</p>
          <div className="flex justify-center gap-4">
            <a href="#" className="hover:text-foreground">
              Terms of Service
            </a>
            <a href="#" className="hover:text-foreground">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-foreground">
              Agricultural Safety Disclaimer
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
