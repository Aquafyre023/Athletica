"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import {
  MapPin,
  Globe,
  Share2,
  Mail,
  Phone,
  Link as LinkIcon,
  CheckCircle,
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
  QrCode,
  Building2,
  GraduationCap,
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

interface FullProfileProps {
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

const ROLE_LABELS: Record<string, string> = {
  ATHLETE: "Athlete",
  COACH: "Coach",
  SCOUT: "Scout",
  TOURNAMENT_ORGANIZER: "Organizer",
};

const ROLE_VARIANTS: Record<string, "default" | "info" | "success" | "warning" | "secondary"> = {
  ATHLETE: "default",
  COACH: "info",
  SCOUT: "success",
  TOURNAMENT_ORGANIZER: "warning",
};

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  twitter: <Hash className="h-4 w-4" />,
  instagram: <AtSign className="h-4 w-4" />,
  linkedin: <Globe className="h-4 w-4" />,
  youtube: <Video className="h-4 w-4" />,
  tiktok: <MessageCircle className="h-4 w-4" />,
};

export function FullProfile({
  profileUser,
  currentUserId,
  isOwnProfile,
  followersCount,
  followingCount,
  postsCount,
  connectionStatus: initialConnectionStatus,
  enrichedPosts,
}: FullProfileProps) {
  const [shareCopied, setShareCopied] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(initialConnectionStatus);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [profileUrl, setProfileUrl] = useState("");

  useState(() => {
    if (typeof window !== "undefined") {
      setProfileUrl(`${window.location.origin}/profile/${profileUser.id}`);
    }
  });

  const getProfileUrl = useCallback(() => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/profile/${profileUser.id}`;
    }
    return "";
  }, [profileUser.id]);

  const handleShare = useCallback(async () => {
    const url = getProfileUrl();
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
  }, [getProfileUrl, profileUser.name]);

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

  const roleLabel = ROLE_LABELS[user.role] ?? user.role;
  const roleVariant = ROLE_VARIANTS[user.role] ?? "secondary";
  const isPro =
    user.subscriptionTier === "ATHLETE_PRO" ||
    user.subscriptionTier === "COACH_PRO" ||
    user.subscriptionTier === "SCOUT_PRO" ||
    user.subscriptionTier === "ORGANIZER_PRO";

  const experience = ((profile?.experience as ExperienceEntry[] | null) ?? []);
  const education = ((profile?.education as EducationEntry[] | null) ?? []);
  const achievements = ((profile?.achievements as unknown as AchievementEntry[] | null) ?? []);
  const skills: string[] = profile?.skills ?? [];
  const certifications: string[] = profile?.certifications ?? [];
  const languages: string[] = profile?.languages ?? [];
  const highlightVideos: string[] = profile?.highlightVideos ?? [];
  const socialLinks =
    (profile?.socialLinks as SocialLinks | null) ??
    (user.socialLinks as SocialLinks | null) ??
    {};

  const availabilityConfig: Record<string, { label: string; color: string }> = {
    OPEN_TO_WORK: { label: "Open to Work", color: "text-green-400 bg-green-500/10" },
    OPEN_TO_CONNECT: { label: "Open to Connect", color: "text-yellow-400 bg-yellow-500/10" },
    NOT_AVAILABLE: { label: "Unavailable", color: "text-gray-400 bg-gray-500/10" },
  };

  const avail =
    availabilityConfig[profile?.availability ?? "NOT_AVAILABLE"] ??
    availabilityConfig.NOT_AVAILABLE;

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
          <Button
            onClick={handleAccept}
            disabled={actionLoading === "accept"}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Accept
          </Button>
          <Button
            variant="outline"
            onClick={handleDecline}
            disabled={actionLoading === "decline"}
          >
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
          <Button
            variant="outline"
            onClick={handleRemove}
            disabled={actionLoading === "remove"}
          >
            Remove
          </Button>
        </>
      );
    }

    return null;
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 bg-[#0a0a0f] min-h-screen">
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
              background:
                "linear-gradient(135deg, #1e40af 0%, #7c3aed 50%, #db2777 100%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/80 to-transparent" />
      </div>

      {/* Profile Header */}
      <div className="px-4 sm:px-8 pb-6 -mt-16 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="relative">
            <Avatar
              src={user.avatarUrl ?? undefined}
              alt={user.name ?? "User"}
              size="xl"
              fallback={user.name ?? "U"}
              className="border-4 border-[#0a0a0f] shadow-lg"
            />
            {isPro && (
              <div
                className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1 shadow-lg"
                title="Pro Member"
              >
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 pt-2 sm:pt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-white truncate">
                {user.name ?? "Unnamed User"}
              </h1>
              <Badge variant={roleVariant}>{roleLabel}</Badge>
              {isPro && (
                <Badge variant="info" className="gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Pro
                </Badge>
              )}
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${avail.color}`}
              >
                {avail.label}
              </span>
            </div>
            {profile?.headline && (
              <p className="text-gray-400 mt-1">{profile.headline}</p>
            )}
            <div className="flex items-center gap-3 text-sm text-gray-400 mt-1 flex-wrap">
              {user.sport && <span>{user.sport}</span>}
              {user.position && (
                <span className="text-blue-400">{user.position}</span>
              )}
              {user.team && <span>{user.team}</span>}
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap pt-2 sm:pt-4">
            {isOwnProfile ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => setEditModalOpen(true)}
                >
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
                <Button
                  variant="outline"
                  onClick={() => setQrModalOpen(true)}
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  QR
                </Button>
              </>
            ) : (
              <>
                {renderConnectionButton()}
                <Button
                  variant="outline"
                  onClick={() => setContactModalOpen(true)}
                >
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
                <Button
                  variant="outline"
                  onClick={() => setQrModalOpen(true)}
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  QR
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bio */}
      {user.bio && (
        <div className="px-4 sm:px-8 pb-4">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="py-4">
              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                {user.bio}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats Row */}
      <div className="px-4 sm:px-8 py-4 grid grid-cols-3 gap-4">
        <Card className="text-center py-3 bg-gray-900 border-gray-800">
          <p className="text-2xl font-bold text-white">{followersCount}</p>
          <p className="text-xs text-gray-400 mt-1">Followers</p>
        </Card>
        <Card className="text-center py-3 bg-gray-900 border-gray-800">
          <p className="text-2xl font-bold text-white">{followingCount}</p>
          <p className="text-xs text-gray-400 mt-1">Following</p>
        </Card>
        <Card className="text-center py-3 bg-gray-900 border-gray-800">
          <p className="text-2xl font-bold text-white">{postsCount}</p>
          <p className="text-xs text-gray-400 mt-1">Posts</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="px-4 sm:px-8">
        <Tabs defaultValue="about">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="about">About</TabsTrigger>
            {user.role === "ATHLETE" && (
              <>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="achievements">Achievements</TabsTrigger>
                <TabsTrigger value="videos">Videos</TabsTrigger>
              </>
            )}
            {user.role === "COACH" && (
              <>
                <TabsTrigger value="certifications">Certifications</TabsTrigger>
                <TabsTrigger value="experience">Experience</TabsTrigger>
              </>
            )}
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="posts">Posts</TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about">
            <div className="mt-4 space-y-4">
              {/* Athlete Physical Stats */}
              {user.role === "ATHLETE" &&
                (user.height || user.weight || user.age || user.experience) && (
                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader className="border-gray-800">
                      <CardTitle className="text-base text-white">
                        Physical Stats
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {user.height && (
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                              <Ruler className="h-5 w-5 text-blue-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Height</p>
                              <p className="text-sm font-medium text-white">
                                {user.height}
                              </p>
                            </div>
                          </div>
                        )}
                        {user.weight && (
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                              <Weight className="h-5 w-5 text-purple-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Weight</p>
                              <p className="text-sm font-medium text-white">
                                {user.weight}
                              </p>
                            </div>
                          </div>
                        )}
                        {user.age && (
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                              <Calendar className="h-5 w-5 text-green-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Age</p>
                              <p className="text-sm font-medium text-white">
                                {user.age}
                              </p>
                            </div>
                          </div>
                        )}
                        {user.experience && (
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                              <Briefcase className="h-5 w-5 text-amber-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Experience</p>
                              <p className="text-sm font-medium text-white">
                                {user.experience}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

              {/* Coach Specialization */}
              {user.role === "COACH" && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Specialization
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {user.sport && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <Trophy className="h-5 w-5 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Sport</p>
                            <p className="text-sm font-medium text-white">
                              {user.sport}
                            </p>
                          </div>
                        </div>
                      )}
                      {user.experience && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                            <Briefcase className="h-5 w-5 text-amber-400" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Experience</p>
                            <p className="text-sm font-medium text-white">
                              {user.experience}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Coach Certifications */}
              {user.role === "COACH" && certifications.length > 0 && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Certifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {certifications.map((cert) => (
                        <Badge key={cert} variant="info">
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Coach Availability */}
              {user.role === "COACH" && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Availability
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${avail.color}`}
                    >
                      {avail.label}
                    </span>
                  </CardContent>
                </Card>
              )}

              {/* Summary */}
              {profile?.summary && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {profile.summary}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Languages */}
              {languages.length > 0 && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Languages
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {languages.map((lang) => (
                        <Badge key={lang} variant="outline">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Social Links */}
              {Object.keys(socialLinks).length > 0 && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="border-gray-800">
                    <CardTitle className="text-base text-white">
                      Social Links
                    </CardTitle>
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
                            className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 transition-colors group"
                          >
                            <div className="h-9 w-9 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 text-blue-400">
                              {SOCIAL_ICONS[platform] ?? (
                                <Globe className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white capitalize">
                                {platform}
                              </p>
                              <p className="text-xs text-gray-400 truncate">
                                {url as string}
                              </p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-gray-500 group-hover:text-blue-400 shrink-0 transition-colors" />
                          </a>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* QR Code */}
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader className="border-gray-800">
                  <CardTitle className="text-base text-white">
                    Profile QR Code
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-3">
                  <div className="bg-white p-4 rounded-xl">
                    <QRCodeSVG
                      value={
                        typeof window !== "undefined"
                          ? `${window.location.origin}/profile/${user.id}`
                          : `/profile/${user.id}`
                      }
                      size={192}
                      level="M"
                      fgColor="#000000"
                      bgColor="#ffffff"
                    />
                  </div>
                  <p className="text-xs text-gray-400 text-center">
                    Scan to view {user.name ?? "this"}&apos;s profile
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Experience Tab */}
          {(user.role === "ATHLETE" || user.role === "COACH") && (
            <TabsContent value="experience">
              <Card className="mt-4 bg-gray-900 border-gray-800">
                <CardContent>
                  {experience.length > 0 ? (
                    <div className="space-y-4">
                      {experience.map((exp, idx) => (
                        <div key={idx} className="flex gap-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-blue-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-white">
                              {exp.title}
                            </h4>
                            <p className="text-sm text-gray-400">
                              {exp.company}
                            </p>
                            {exp.location && (
                              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="h-3 w-3" />
                                {exp.location}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-0.5">
                              {exp.startDate} —{" "}
                              {exp.currentlyHere ? "Present" : exp.endDate ?? "N/A"}
                            </p>
                            {exp.description && (
                              <p className="text-sm text-gray-300 mt-1">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No experience added yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Education Tab */}
          {user.role === "ATHLETE" && (
            <TabsContent value="education">
              <Card className="mt-4 bg-gray-900 border-gray-800">
                <CardContent>
                  {education.length > 0 ? (
                    <div className="space-y-4">
                      {education.map((edu, idx) => (
                        <div key={idx} className="flex gap-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                            <GraduationCap className="h-5 w-5 text-purple-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-white">
                              {edu.degree ? edu.degree : edu.school}
                            </h4>
                            <p className="text-sm text-gray-400">
                              {edu.degree ? edu.school : ""}
                              {edu.fieldOfStudy
                                ? ` — ${edu.fieldOfStudy}`
                                : ""}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {edu.startDate} — {edu.endDate ?? "Present"}
                            </p>
                            {edu.description && (
                              <p className="text-sm text-gray-300 mt-1">
                                {edu.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No education added yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Achievements Tab */}
          {user.role === "ATHLETE" && (
            <TabsContent value="achievements">
              <Card className="mt-4 bg-gray-900 border-gray-800">
                <CardContent>
                  {achievements.length > 0 ? (
                    <div className="space-y-4">
                      {achievements.map((ach, idx) => (
                        <div key={idx} className="flex gap-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                            <Trophy className="h-5 w-5 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-white">
                              {ach.title}
                            </h4>
                            {ach.organization && (
                              <p className="text-sm text-gray-400">
                                {ach.organization}
                              </p>
                            )}
                            {ach.date && (
                              <p className="text-xs text-gray-500 mt-0.5">
                                {ach.date}
                              </p>
                            )}
                            {ach.description && (
                              <p className="text-sm text-gray-300 mt-1">
                                {ach.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No achievements added yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Certifications Tab (Coach) */}
          {user.role === "COACH" && (
            <TabsContent value="certifications">
              <Card className="mt-4 bg-gray-900 border-gray-800">
                <CardContent>
                  {certifications.length > 0 ? (
                    <div className="space-y-3">
                      {certifications.map((cert) => (
                        <div
                          key={cert}
                          className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 border border-gray-800"
                        >
                          <ShieldCheck className="h-5 w-5 text-green-400 shrink-0" />
                          <span className="text-sm text-white">{cert}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No certifications added yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Skills Tab */}
          <TabsContent value="skills">
            <Card className="mt-4 bg-gray-900 border-gray-800">
              <CardContent>
                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="default" size="lg">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-8">
                    No skills added yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Videos Tab (Athlete) */}
          {user.role === "ATHLETE" && (
            <TabsContent value="videos">
              <Card className="mt-4 bg-gray-900 border-gray-800">
                <CardContent>
                  {highlightVideos.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {highlightVideos.map((video, idx) => (
                        <a
                          key={idx}
                          href={video}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 transition-all"
                        >
                          <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0 group-hover:bg-red-500/20 transition-colors">
                            <Play className="h-5 w-5 text-red-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white truncate">
                              Highlight Video {idx + 1}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                              {video}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-gray-500 group-hover:text-blue-400 shrink-0 transition-colors" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No highlight videos added yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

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
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Contact"
        size="sm"
      >
        <div className="space-y-4 py-2">
          <p className="text-sm text-gray-400">
            Reach out to {user.name ?? "this user"} through one of these
            channels.
          </p>
          {user.website && (
            <a
              href={user.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 transition-colors"
            >
              <LinkIcon className="h-5 w-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">Website</p>
                <p className="text-xs text-gray-400 truncate">
                  {user.website}
                </p>
              </div>
            </a>
          )}
          {user.email && (
            <a
              href={`mailto:${user.email}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 transition-colors"
            >
              <Mail className="h-5 w-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">Email</p>
                <p className="text-xs text-gray-400 truncate">
                  {user.email}
                </p>
              </div>
            </a>
          )}
          {user.phone && (
            <a
              href={`tel:${user.phone}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-800 transition-colors"
            >
              <Phone className="h-5 w-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">Phone</p>
                <p className="text-xs text-gray-400 truncate">
                  {user.phone}
                </p>
              </div>
            </a>
          )}
          {!user.website && !user.email && !user.phone && (
            <p className="text-sm text-gray-500 text-center py-4">
              No contact information available.
            </p>
          )}
        </div>
      </Modal>

      {/* QR Code Modal */}
      <Modal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="QR Code"
        size="sm"
      >
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="bg-white p-4 rounded-xl">
            <QRCodeSVG
              value={
                typeof window !== "undefined"
                  ? `${window.location.origin}/profile/${user.id}`
                  : `/profile/${user.id}`
              }
              size={192}
              level="M"
              fgColor="#000000"
              bgColor="#ffffff"
            />
          </div>
          <p className="text-sm text-gray-400 text-center">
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
