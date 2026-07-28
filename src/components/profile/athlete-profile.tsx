"use client";

import { useEffect, useState, useCallback } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import {
  MapPin,
  Globe,
  GraduationCap,
  Building2,
  Share2,
  Mail,
  Phone,
  Link as LinkIcon,
  CheckCircle,
  QrCode,
  UserPlus,
  Clock,
  MessageSquare,
  Edit3,
  ExternalLink,
  Play,
  Trophy,
  Ruler,
  Weight,
  Calendar,
  Briefcase,
  ShieldCheck,
  Hash,
  AtSign,
  MessageCircle,
  Video,
} from "lucide-react";
import type {
  UserWithProfile,
  ExperienceEntry,
  EducationEntry,
  AchievementEntry,
  SocialLinks,
  PostWithAuthor,
} from "@/types";
import { PostFeed } from "@/components/feed/post-feed";
import { ProfileEditModal } from "@/components/profile/profile-edit-modal";
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  declineConnectionRequest,
  removeConnection,
} from "@/actions/connection";

type ProfileUser = UserWithProfile;

interface AthleteProfileProps {
  profileUser: ProfileUser;
  currentUserId: string | null;
  isOwnProfile: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  connectionStatus: {
    status: string | null;
    connectionId: string | null;
    isRequester: boolean;
  } | null;
  enrichedPosts: PostWithAuthor[];
}

const roleLabelMap: Record<string, string> = {
  ATHLETE: "Athlete",
  COACH: "Coach",
  SCOUT: "Scout",
  TOURNAMENT_ORGANIZER: "Organizer",
};

const roleVariantMap: Record<string, "default" | "info" | "success" | "warning" | "secondary"> = {
  ATHLETE: "default",
  COACH: "info",
  SCOUT: "success",
  AGENT: "warning",
};

const socialIconMap: Record<string, React.ReactNode> = {
  twitter: <Hash className="h-4 w-4" />,
  instagram: <AtSign className="h-4 w-4" />,
  linkedin: <Globe className="h-4 w-4" />,
  youtube: <Video className="h-4 w-4" />,
  tiktok: <MessageCircle className="h-4 w-4" />,
};

function QRCodeSection({ url }: { url: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 200,
      margin: 2,
      color: {
        dark: "#ffffff",
        light: "#111827",
      },
      errorCorrectionLevel: "M",
    }).then((dataUrl) => setDataUrl(dataUrl));
  }, [url]);

  if (!dataUrl) {
    return (
      <div className="w-48 h-48 bg-card rounded-xl animate-pulse flex items-center justify-center">
        <QrCode className="h-8 w-8 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="bg-card p-4 rounded-xl border border-border">
      <img src={dataUrl} alt="QR Code" className="w-48 h-48" />
    </div>
  );
}

export function AthleteProfile({
  profileUser,
  currentUserId,
  isOwnProfile,
  followersCount,
  followingCount,
  postsCount,
  connectionStatus: initialConnectionStatus,
  enrichedPosts,
}: AthleteProfileProps) {
  const [profileUrl, setProfileUrl] = useState("");
  const [shareCopied, setShareCopied] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(initialConnectionStatus);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    setProfileUrl(window.location.href);
  }, []);

  const handleShare = useCallback(async () => {
    const url = profileUrl || `${window.location.origin}/profile/${profileUser.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      if (navigator.share) {
        navigator.share({
          title: profileUser.name ?? "Profile",
          url,
        });
      }
    }
  }, [profileUrl, profileUser.id, profileUser.name]);

  const handleConnect = useCallback(async () => {
    setActionLoading("connect");
    const result = await sendConnectionRequest(profileUser.id);
    if (!result.error) {
      setConnectionStatus({
        status: "PENDING",
        connectionId: result.data?.id ?? null,
        isRequester: true,
      });
    }
    setActionLoading(null);
  }, [profileUser.id]);

  const handleAccept = useCallback(async () => {
    if (!connectionStatus?.connectionId) return;
    setActionLoading("accept");
    const result = await acceptConnectionRequest(connectionStatus.connectionId);
    if (!result.error) {
      setConnectionStatus({
        status: "ACCEPTED",
        connectionId: connectionStatus.connectionId,
        isRequester: false,
      });
    }
    setActionLoading(null);
  }, [connectionStatus]);

  const handleDecline = useCallback(async () => {
    if (!connectionStatus?.connectionId) return;
    setActionLoading("decline");
    const result = await declineConnectionRequest(connectionStatus.connectionId);
    if (!result.error) {
      setConnectionStatus(null);
    }
    setActionLoading(null);
  }, [connectionStatus]);

  const handleRemove = useCallback(async () => {
    if (!connectionStatus?.connectionId) return;
    setActionLoading("remove");
    const result = await removeConnection(connectionStatus.connectionId);
    if (!result.error) {
      setConnectionStatus(null);
    }
    setActionLoading(null);
  }, [connectionStatus]);

  const handleMessage = useCallback(() => {
    window.location.href = `/messages?userId=${profileUser.id}`;
  }, [profileUser.id]);

  const user = profileUser;
  const profile = profileUser.profile;

  const roleLabel = roleLabelMap[user.role] ?? user.role;
  const roleVariant = roleVariantMap[user.role] ?? "secondary";
  const isPro = user.subscriptionTier === "ATHLETE_PRO";

  const experience = ((profile?.experience as ExperienceEntry[] | null) ?? []);
  const education = ((profile?.education as EducationEntry[] | null) ?? []);
  const achievements = ((profile?.achievements as unknown as AchievementEntry[] | null) ?? []);
  const skills: string[] = profile?.skills ?? [];
  const certifications: string[] = profile?.certifications ?? [];
  const languages: string[] = profile?.languages ?? [];
  const highlightVideos: string[] = profile?.highlightVideos ?? [];
  const socialLinks = (profile?.socialLinks as SocialLinks | null) ?? (user.socialLinks as SocialLinks | null) ?? {};

  const availabilityConfig: Record<string, { label: string; color: string }> = {
    OPEN_TO_WORK: { label: "Open to Work", color: "text-green-400 bg-green-500/10" },
    OPEN_TO_CONNECT: { label: "Open to Connect", color: "text-yellow-400 bg-yellow-500/10" },
    NOT_AVAILABLE: { label: "Unavailable", color: "text-muted-foreground bg-secondary" },
  };

  const avail = availabilityConfig[profile?.availability ?? "NOT_AVAILABLE"] ?? availabilityConfig.NOT_AVAILABLE;

  const renderConnectionButton = () => {
    if (!currentUserId || isOwnProfile) return null;

    if (!connectionStatus || connectionStatus.status === null) {
      return (
        <Button onClick={handleConnect} disabled={actionLoading === "connect"}>
          <UserPlus className="h-4 w-4 mr-2" />
          {actionLoading === "connect" ? "Sending..." : "Connect"}
        </Button>
      );
    }

    if (connectionStatus.status === "PENDING" && connectionStatus.isRequester) {
      return (
        <Button variant="outline" disabled>
          <Clock className="h-4 w-4 mr-2" />
          Pending
        </Button>
      );
    }

    if (connectionStatus.status === "PENDING" && !connectionStatus.isRequester) {
      return (
        <>
          <Button onClick={handleAccept} disabled={actionLoading === "accept"} className="bg-green-600 hover:bg-green-700">
            <CheckCircle className="h-4 w-4 mr-2" />
            Accept
          </Button>
          <Button variant="outline" onClick={handleDecline} disabled={actionLoading === "decline"}>
            Decline
          </Button>
        </>
      );
    }

    if (connectionStatus.status === "ACCEPTED") {
      return (
        <>
          <Button onClick={handleMessage}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Message
          </Button>
          <Button variant="outline" onClick={handleRemove} disabled={actionLoading === "remove"}>
            Remove
          </Button>
        </>
      );
    }

    return null;
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Cover Image */}
      <div className="relative h-48 sm:h-64 rounded-t-xl overflow-hidden">
        {user.coverImageUrl ? (
          <Image
            src={user.coverImageUrl}
            alt="Cover"
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: "linear-gradient(135deg, #1e40af 0%, #7c3aed 50%, #db2777 100%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
      </div>

      {/* Profile Header */}
      <div className="px-4 sm:px-8 pb-6 -mt-16 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          {/* Avatar */}
          <div className="relative">
            <Avatar
              src={user.avatarUrl ?? undefined}
              alt={user.name ?? "User"}
              size="xl"
              fallback={user.name ?? "U"}
              className="border-4 border-background shadow-lg"
            />
            {isPro && (
              <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1 shadow-lg" title="Athlete Pro">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
            )}
          </div>

          {/* Name + Meta */}
          <div className="flex-1 min-w-0 pt-2 sm:pt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground truncate">
                {user.name ?? "Unnamed User"}
              </h1>
              <Badge variant={roleVariant}>{roleLabel}</Badge>
              {isPro && (
                <Badge variant="info" className="gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Pro
                </Badge>
              )}
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${avail.color}`}>
                {avail.label}
              </span>
            </div>
            {profile?.headline && (
              <p className="text-muted-foreground mt-1">{profile.headline}</p>
            )}
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1 flex-wrap">
              {user.sport && <span>{user.sport}</span>}
              {user.position && <span className="text-primary">{user.position}</span>}
              {user.team && <span>{user.team}</span>}
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap pt-2 sm:pt-4">
            {isOwnProfile ? (
              <>
                <Button variant="outline" onClick={() => setEditModalOpen(true)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="outline" onClick={handleShare}>
                  {shareCopied ? (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  ) : (
                    <Share2 className="h-4 w-4 mr-2" />
                  )}
                  {shareCopied ? "Copied!" : "Share"}
                </Button>
                <Button variant="outline" onClick={() => setQrModalOpen(true)}>
                  <QrCode className="h-4 w-4 mr-2" />
                  QR
                </Button>
              </>
            ) : (
              <>
                {renderConnectionButton()}
                <Button variant="outline" onClick={() => setContactModalOpen(true)}>
                  <Mail className="h-4 w-4 mr-2" />
                  Contact
                </Button>
                <Button variant="outline" onClick={handleShare}>
                  {shareCopied ? (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  ) : (
                    <Share2 className="h-4 w-4 mr-2" />
                  )}
                  {shareCopied ? "Copied!" : "Share"}
                </Button>
                <Button variant="outline" onClick={() => setQrModalOpen(true)}>
                  <QrCode className="h-4 w-4 mr-2" />
                  QR
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-4 sm:px-8 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="text-center py-3 glow-sm">
          <p className="text-2xl font-bold gradient-text">{followersCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Followers</p>
        </Card>
        <Card className="text-center py-3 glow-sm">
          <p className="text-2xl font-bold gradient-text">{followingCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Following</p>
        </Card>
        <Card className="text-center py-3 glow-sm">
          <p className="text-2xl font-bold gradient-text">{postsCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Posts</p>
        </Card>
        <Card className="text-center py-3 glow-sm">
          <p className="text-2xl font-bold gradient-text">{experience.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Experiences</p>
        </Card>
      </div>

      {/* Bio */}
      {user.bio && (
        <div className="px-4 sm:px-8 pb-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{user.bio}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="px-4 sm:px-8">
        <Tabs defaultValue="about">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="posts">Posts</TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about">
            <div className="mt-4 space-y-4">
              {/* Physical Stats */}
              {(user.height || user.weight || user.age || user.experience) && (
                <Card className="animate-slide-up">
                  <CardHeader>
                    <CardTitle className="text-base">Physical Stats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {user.height && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Ruler className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Height</p>
                            <p className="text-sm font-medium text-foreground">{user.height}</p>
                          </div>
                        </div>
                      )}
                      {user.weight && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Weight className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Weight</p>
                            <p className="text-sm font-medium text-foreground">{user.weight}</p>
                          </div>
                        </div>
                      )}
                      {user.age && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Age</p>
                            <p className="text-sm font-medium text-foreground">{user.age}</p>
                          </div>
                        </div>
                      )}
                      {user.experience && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Briefcase className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Experience</p>
                            <p className="text-sm font-medium text-foreground">{user.experience}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Summary */}
              {profile?.summary && (
                <Card className="animate-slide-up delay-100">
                  <CardHeader>
                    <CardTitle className="text-base">Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{profile.summary}</p>
                  </CardContent>
                </Card>
              )}

              {/* Languages */}
              {languages.length > 0 && (
                <Card className="animate-slide-up delay-200">
                  <CardHeader>
                    <CardTitle className="text-base">Languages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {languages.map((lang) => (
                        <Badge key={lang} variant="outline">{lang}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Certifications */}
              {certifications.length > 0 && (
                <Card className="animate-slide-up delay-300">
                  <CardHeader>
                    <CardTitle className="text-base">Certifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {certifications.map((cert) => (
                        <Badge key={cert} variant="info">{cert}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Social Links */}
              {Object.keys(socialLinks).length > 0 && (
                <Card className="animate-slide-up delay-400">
                  <CardHeader>
                    <CardTitle className="text-base">Social Links</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(socialLinks).map(([platform, url]) => {
                        if (!url) return null;
                        return (
                          <a
                            key={platform}
                            href={url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-card-hover border border-border transition-colors group"
                          >
                            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                              {socialIconMap[platform] ?? <Globe className="h-4 w-4" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-foreground capitalize">{platform}</p>
                              <p className="text-xs text-muted-foreground truncate">{url as string}</p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
                          </a>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* QR Code */}
              {profileUrl && (
                <Card className="animate-slide-up delay-500">
                  <CardHeader>
                    <CardTitle className="text-base">Profile QR Code</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center gap-3">
                    <QRCodeSection url={profileUrl} />
                    <p className="text-xs text-muted-foreground text-center">
                      Scan to view {user.name ?? "this"}&apos;s profile
                    </p>
                  </CardContent>
                </Card>
              )}

              {!profile?.summary && languages.length === 0 && certifications.length === 0 && Object.keys(socialLinks).length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-sm text-muted-foreground">No information available yet.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Experience Tab */}
          <TabsContent value="experience">
            <Card className="mt-4">
              <CardContent>
                {experience.length > 0 ? (
                  <div className="space-y-4">
                    {experience.map((exp, idx) => (
                      <div key={idx} className="flex gap-3 group">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-foreground">{exp.title}</h4>
                          <p className="text-sm text-muted-foreground">{exp.company}</p>
                          {exp.location && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3" />
                              {exp.location}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {exp.startDate} — {exp.currentlyHere ? "Present" : exp.endDate ?? "N/A"}
                          </p>
                          {exp.description && (
                            <p className="text-sm text-foreground/80 mt-1">{exp.description}</p>
                          )}
                        </div>
                        {idx < experience.length - 1 && (
                          <div className="absolute left-[3.05rem] mt-10 w-px h-full bg-border hidden" />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No experience added yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Education Tab */}
          <TabsContent value="education">
            <Card className="mt-4">
              <CardContent>
                {education.length > 0 ? (
                  <div className="space-y-4">
                    {education.map((edu, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                          <GraduationCap className="h-5 w-5 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-foreground">
                            {edu.degree ? edu.degree : edu.school}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {edu.degree ? edu.school : ""}
                            {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {edu.startDate} — {edu.endDate ?? "Present"}
                          </p>
                          {edu.description && (
                            <p className="text-sm text-foreground/80 mt-1">{edu.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No education added yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements">
            <Card className="mt-4">
              <CardContent>
                {achievements.length > 0 ? (
                  <div className="space-y-4">
                    {achievements.map((ach, idx) => (
                      <div key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                          <Trophy className="h-5 w-5 text-yellow-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-foreground">{ach.title}</h4>
                          {ach.organization && (
                            <p className="text-sm text-muted-foreground">{ach.organization}</p>
                          )}
                          {ach.date && (
                            <p className="text-xs text-muted-foreground mt-0.5">{ach.date}</p>
                          )}
                          {ach.description && (
                            <p className="text-sm text-foreground/80 mt-1">{ach.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No achievements added yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills">
            <Card className="mt-4">
              <CardContent>
                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="default" size="lg">{skill}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No skills added yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos">
            <Card className="mt-4">
              <CardContent>
                {highlightVideos.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {highlightVideos.map((video, idx) => (
                      <a
                        key={idx}
                        href={video}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-card-hover border border-border transition-all"
                      >
                        <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0 group-hover:bg-red-500/20 transition-colors">
                          <Play className="h-5 w-5 text-red-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">Highlight Video {idx + 1}</p>
                          <p className="text-xs text-muted-foreground truncate">{video}</p>
                        </div>
                        <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No highlight videos added yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Posts Tab */}
          <TabsContent value="posts">
            <div className="mt-4">
              <PostFeed
                posts={enrichedPosts}
                currentUserId={currentUserId ?? ""}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Contact Modal */}
      <Modal isOpen={contactModalOpen} onClose={() => setContactModalOpen(false)} title="Contact" size="sm">
        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">
            Reach out to {user.name ?? "this user"} through one of these channels.
          </p>
          {user.website && (
            <a
              href={user.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-card-hover border border-border transition-colors"
            >
              <LinkIcon className="h-5 w-5 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Website</p>
                <p className="text-xs text-muted-foreground truncate">{user.website}</p>
              </div>
            </a>
          )}
          {user.email && (
            <a
              href={`mailto:${user.email}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-card-hover border border-border transition-colors"
            >
              <Mail className="h-5 w-5 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Email</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </a>
          )}
          {user.phone && (
            <a
              href={`tel:${user.phone}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-card-hover border border-border transition-colors"
            >
              <Phone className="h-5 w-5 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Phone</p>
                <p className="text-xs text-muted-foreground truncate">{user.phone}</p>
              </div>
            </a>
          )}
          {!user.website && !user.email && !user.phone && (
            <p className="text-sm text-muted-foreground text-center py-4">No contact information available.</p>
          )}
        </div>
      </Modal>

      {/* QR Code Modal */}
      <Modal isOpen={qrModalOpen} onClose={() => setQrModalOpen(false)} title="QR Code" size="sm">
        <div className="flex flex-col items-center gap-4 py-4">
          {profileUrl && <QRCodeSection url={profileUrl} />}
          <p className="text-sm text-muted-foreground text-center">
            Scan to view {user.name ?? "this"}&apos;s profile
          </p>
        </div>
      </Modal>

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <ProfileEditModal
          user={{
            id: user.id,
            name: user.name,
            headline: profile?.headline ?? null,
            sport: user.sport,
            team: user.team,
            location: user.location,
            website: user.website,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            coverImageUrl: user.coverImageUrl,
            position: user.position,
            height: user.height,
            weight: user.weight,
            profile: profile
              ? {
                  headline: profile.headline,
                  summary: profile.summary,
                  experience: profile.experience,
                  education: profile.education,
                  skills: profile.skills,
                  certifications: profile.certifications,
                  languages: profile.languages,
                  availability: profile.availability,
                  socialLinks: profile.socialLinks,
                  achievements: profile.achievements,
                }
              : null,
          }}
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
        />
      )}
    </div>
  );
}
