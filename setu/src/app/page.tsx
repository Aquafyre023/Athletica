import Link from "next/link";
import { Trophy, Users, Briefcase, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/footer";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <Trophy className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">Setu</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-24 text-center md:px-6">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            The Network for{" "}
            <span className="text-primary">Sports Professionals</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Connect with athletes, coaches, scouts, and tournament organizers.
            Build your career in sports with the platform designed exclusively
            for the sports industry.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Join Setu <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>
        </section>

        <section className="border-t bg-muted/30 py-24">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="text-center text-3xl font-bold">
              Built for Every Role in Sports
            </h2>
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">
                  Athletes & Coaches
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Showcase your achievements, connect with teams, and advance
                  your career in professional sports.
                </p>
              </div>

              <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Briefcase className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">
                  Scouts & Agents
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Discover emerging talent, manage opportunities, and build your
                  professional network.
                </p>
              </div>

              <div className="rounded-xl border bg-card p-8 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Trophy className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">
                  Tournament Organizers
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Create and manage tournaments, recruit participants, and grow
                  your events.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
