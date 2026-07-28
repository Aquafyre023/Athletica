"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trophy, Plus, Calendar, MapPin, Users, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { CreateTournamentModal } from "./create-tournament-modal";
import { format } from "date-fns";

interface Tournament {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startTime: Date;
  endTime: Date | null;
  sport: string | null;
  maxParticipants: number | null;
  prizePool: string | null;
  coverImageUrl: string | null;
  _count: { registrations: number };
}

interface MyTournamentsClientProps {
  tournaments: Tournament[];
}

export function MyTournamentsClient({ tournaments }: MyTournamentsClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Tournaments</h1>
          <p className="text-muted-foreground">Manage your tournaments</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gradient-bg text-white">
          <Plus className="h-4 w-4 mr-2" /> Create Tournament
        </Button>
      </div>

      {tournaments.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No tournaments yet</h3>
            <p className="text-muted-foreground mb-4">Create your first tournament to get started.</p>
            <Button onClick={() => setShowCreate(true)} className="gradient-bg text-white">
              <Plus className="h-4 w-4 mr-2" /> Create Tournament
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} className="bg-card border-border card-hover">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-foreground truncate">{tournament.title}</h3>
                    {tournament.sport && (
                      <Badge variant="secondary" size="sm" className="mt-1">{tournament.sport}</Badge>
                    )}
                  </div>
                  <DropdownMenu
                    trigger={
                      <button className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent/50 transition-colors">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    }
                    items={[
                      { label: "Edit", icon: Pencil, onClick: () => {} },
                      { label: "Delete", icon: Trash2, onClick: () => {}, destructive: true },
                    ]}
                  />
                </div>

                {tournament.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{tournament.description}</p>
                )}

                <div className="space-y-2 text-sm text-muted-foreground">
                  {tournament.location && (
                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" /> {tournament.location}</div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0" />
                    {format(new Date(tournament.startTime), "MMM d, yyyy")}
                    {tournament.endTime && ` - ${format(new Date(tournament.endTime), "MMM d, yyyy")}`}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0" />
                    {tournament._count.registrations}{tournament.maxParticipants ? ` / ${tournament.maxParticipants}` : ""} registered
                  </div>
                </div>

                {tournament.prizePool && (
                  <div className="mt-3">
                    <Badge variant="success" size="sm">Prize: {tournament.prizePool}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateTournamentModal isOpen={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
