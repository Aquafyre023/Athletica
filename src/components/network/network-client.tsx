"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Users,
  UserPlus,
  Check,
  X,
  MessageSquare,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { sendConnectionRequest, acceptConnectionRequest, declineConnectionRequest } from "@/actions/connection";

interface ConnectionUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
  team: string | null;
  location: string | null;
}

interface Connection {
  id: string;
  requesterId: string;
  receiverId: string;
  status: string;
  requester: ConnectionUser;
  receiver: ConnectionUser;
}

interface Suggestion {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  sport: string | null;
  team: string | null;
  location: string | null;
  profile: { headline: string | null; skills: string[] } | null;
  _count: { sentConnections: number };
}

interface NetworkClientProps {
  connections: Connection[];
  pendingRequests: Connection[];
  suggestions: Suggestion[];
  currentUserId: string;
}

const ROLE_VARIANTS: Record<string, "default" | "info" | "success" | "warning" | "secondary"> = {
  ATHLETE: "default",
  COACH: "info",
  SCOUT: "success",
  TOURNAMENT_ORGANIZER: "warning",
};

export function NetworkClient({
  connections,
  pendingRequests,
  suggestions,
  currentUserId,
}: NetworkClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [acceptedIds, setAcceptedIds] = useState<Set<string>>(new Set());
  const [declinedIds, setDeclinedIds] = useState<Set<string>>(new Set());
  const [sentRequestIds, setSentRequestIds] = useState<Set<string>>(new Set());

  const enrichedConnections = connections.map((conn) => {
    const other =
      conn.requesterId === currentUserId ? conn.receiver : conn.requester;
    return { ...conn, otherUser: other };
  });

  const filteredConnections = enrichedConnections.filter((conn) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      conn.otherUser.name?.toLowerCase().includes(q) ||
      conn.otherUser.sport?.toLowerCase().includes(q) ||
      conn.otherUser.team?.toLowerCase().includes(q)
    );
  });

  const filteredSuggestions = suggestions.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.sport?.toLowerCase().includes(q) ||
      s.team?.toLowerCase().includes(q)
    );
  });

  const handleAccept = async (connectionId: string) => {
    setPendingIds((prev) => new Set(prev).add(connectionId));
    const result = await acceptConnectionRequest(connectionId);
    if (!result.error) {
      setAcceptedIds((prev) => new Set(prev).add(connectionId));
    }
    setPendingIds((prev) => {
      const next = new Set(prev);
      next.delete(connectionId);
      return next;
    });
  };

  const handleDecline = async (connectionId: string) => {
    setPendingIds((prev) => new Set(prev).add(connectionId));
    const result = await declineConnectionRequest(connectionId);
    if (!result.error) {
      setDeclinedIds((prev) => new Set(prev).add(connectionId));
    }
    setPendingIds((prev) => {
      const next = new Set(prev);
      next.delete(connectionId);
      return next;
    });
  };

  const handleConnect = async (userId: string) => {
    setSentRequestIds((prev) => new Set(prev).add(userId));
    const result = await sendConnectionRequest(userId);
    if (result.error) {
      setSentRequestIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Network</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your connections and discover new people
        </p>
      </div>

      <Tabs defaultValue="connections">
        <TabsList>
          <TabsTrigger value="connections">
            My Connections
            {connections.length > 0 && (
              <Badge variant="secondary" size="sm" className="ml-2">
                {connections.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            {pendingRequests.length > 0 && (
              <Badge variant="warning" size="sm" className="ml-2">
                {pendingRequests.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="suggestions">
            People You May Know
            {suggestions.length > 0 && (
              <Badge variant="default" size="sm" className="ml-2">
                {suggestions.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="connections">
          <div className="mt-4">
            {connections.length > 0 && (
              <div className="mb-4">
                <Input
                  icon={Search}
                  placeholder="Search connections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  inputClassName="h-10 bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            )}

            {filteredConnections.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredConnections.map((conn) => (
                  <Card
                    key={conn.id}
                    className="bg-card border-border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Link href={`/profile/${conn.otherUser.id}`}>
                        <Avatar
                          src={conn.otherUser.avatarUrl ?? undefined}
                          alt={conn.otherUser.name ?? "User"}
                          size="md"
                          fallback={conn.otherUser.name ?? "U"}
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/profile/${conn.otherUser.id}`}
                          className="text-sm font-semibold text-foreground hover:text-primary truncate block"
                        >
                          {conn.otherUser.name ?? "Unnamed User"}
                        </Link>
                        <Badge
                          variant={
                            ROLE_VARIANTS[conn.otherUser.role] ?? "secondary"
                          }
                          size="sm"
                          className="mt-1"
                        >
                          {conn.otherUser.role
                            .charAt(0) +
                            conn.otherUser.role.slice(1).toLowerCase()}
                        </Badge>
                        {(conn.otherUser.sport || conn.otherUser.team) && (
                          <p className="text-xs text-muted-foreground mt-1 truncate">
                            {[conn.otherUser.sport, conn.otherUser.team]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-border text-muted-foreground hover:bg-secondary"
                        onClick={() =>
                          router.push(`/messages?userId=${conn.otherUser.id}`)
                        }
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 bg-card border border-border rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  No connections yet
                </h3>
                <p className="text-sm text-muted-foreground">
                  Check out suggestions to grow your network.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="pending">
          <div className="mt-4">
            {pendingRequests.length > 0 ? (
              <div className="space-y-3">
                {pendingRequests.map((req) => {
                  const isHandled =
                    acceptedIds.has(req.id) || declinedIds.has(req.id);
                  const isLoading = pendingIds.has(req.id);

                  return (
                    <Card
                      key={req.id}
                      className="bg-card border-border p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Link href={`/profile/${req.requester.id}`}>
                          <Avatar
                            src={req.requester.avatarUrl ?? undefined}
                            alt={req.requester.name ?? "User"}
                            size="md"
                            fallback={req.requester.name ?? "U"}
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/profile/${req.requester.id}`}
                            className="text-sm font-semibold text-foreground hover:text-primary truncate block"
                          >
                            {req.requester.name ?? "Unnamed User"}
                          </Link>
                          <Badge
                            variant={
                              ROLE_VARIANTS[req.requester.role] ?? "secondary"
                            }
                            size="sm"
                            className="mt-1"
                          >
                            {req.requester.role
                              .charAt(0) +
                              req.requester.role.slice(1).toLowerCase()}
                          </Badge>
                          {(req.requester.sport || req.requester.team) && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {[req.requester.sport, req.requester.team]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-border">
                        {isHandled ? (
                          acceptedIds.has(req.id) ? (
                            <p className="text-sm text-green-400 text-center font-medium">
                              Request accepted
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground text-center">
                              Request declined
                            </p>
                          )
                        ) : (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleAccept(req.id)}
                              disabled={isLoading}
                            >
                              <Check className="h-4 w-4 mr-2" />
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 border-border text-muted-foreground hover:bg-secondary"
                              onClick={() => handleDecline(req.id)}
                              disabled={isLoading}
                            >
                              <X className="h-4 w-4 mr-2" />
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 bg-card border border-border rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  No pending requests
                </h3>
                <p className="text-sm text-muted-foreground">You&apos;re all caught up!</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="suggestions">
          <div className="mt-4">
            {suggestions.length > 0 && (
              <div className="mb-4">
                <Input
                  icon={Search}
                  placeholder="Search suggestions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  inputClassName="h-10 bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            )}

            {filteredSuggestions.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSuggestions.map((suggestion) => {
                  const isSent = sentRequestIds.has(suggestion.id);

                  return (
                    <Card
                      key={suggestion.id}
                      className="bg-card border-border p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Link href={`/profile/${suggestion.id}`}>
                          <Avatar
                            src={suggestion.avatarUrl ?? undefined}
                            alt={suggestion.name ?? "User"}
                            size="md"
                            fallback={suggestion.name ?? "U"}
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/profile/${suggestion.id}`}
                            className="text-sm font-semibold text-foreground hover:text-primary truncate block"
                          >
                            {suggestion.name ?? "Unnamed User"}
                          </Link>
                          <Badge
                            variant={
                              ROLE_VARIANTS[suggestion.role] ?? "secondary"
                            }
                            size="sm"
                            className="mt-1"
                          >
                            {suggestion.role
                              .charAt(0) +
                              suggestion.role.slice(1).toLowerCase()}
                          </Badge>
                          {(suggestion.sport || suggestion.team) && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {[suggestion.sport, suggestion.team]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                          {suggestion._count.sentConnections > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {suggestion._count.sentConnections} connections
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-border">
                        {isSent ? (
                          <p className="text-sm text-green-400 text-center font-medium">
                            Request sent
                          </p>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full border-border text-muted-foreground hover:bg-secondary"
                            onClick={() => handleConnect(suggestion.id)}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Connect
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 bg-card border border-border rounded-full flex items-center justify-center">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  No suggestions available
                </h3>
                <p className="text-sm text-muted-foreground">
                  Check back later for new people to connect with.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
