import Link from "next/link";
import { Trophy, Users, Briefcase, Calendar } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20">
            <Trophy className="h-40 w-40 text-white" />
          </div>
          <div className="absolute bottom-32 right-16">
            <Users className="h-24 h-24 text-white" />
          </div>
          <div className="absolute top-1/2 left-1/3">
            <Calendar className="h-20 w-20 text-white" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col justify-center px-12 lg:px-16">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Trophy className="h-6 w-6 text-white" />
            </div>
            <span className="text-3xl font-bold text-white">Athletica</span>
          </Link>

          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            The Sports Network for Professionals
          </h1>

          <p className="text-lg text-white/70 mb-10 leading-relaxed">
            Join the largest network of athletes, coaches, scouts, and sports
            professionals. Build your career and expand your connections.
          </p>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-4 backdrop-blur-sm">
              <Users className="h-8 w-8 text-white/80" />
              <div>
                <p className="text-white font-semibold">50K+</p>
                <p className="text-white/60 text-sm">Professionals</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-4 backdrop-blur-sm">
              <Briefcase className="h-8 w-8 text-white/80" />
              <div>
                <p className="text-white font-semibold">2K+</p>
                <p className="text-white/60 text-sm">Tournaments</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-background">
        <div className="lg:hidden p-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-foreground">Athletica</span>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
