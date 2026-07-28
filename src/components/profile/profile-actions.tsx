"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { ProfileEditModal } from "@/components/profile/profile-edit-modal";
import { Avatar } from "@/components/ui/avatar";
import {
  UserPlus,
  UserCheck,
  Clock,
  Check,
  X,
  MessageSquare,
  Edit3,
  Share2,
  QrCode,
  Mail,
  Phone,
  Link as LinkIcon,
  Copy,
  CheckCircle,
} from "lucide-react";
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  declineConnectionRequest,
  removeConnection,
} from "@/actions/connection";

interface ProfileActionsProps {
  profileUserId: string;
  currentUserId: string;
  isOwnProfile: boolean;
  connectionStatus: {
    status: string | null;
    connectionId: string | null;
    isRequester: boolean;
  } | null;
  profileData?: {
    name: string | null;
    headline: string | null;
    sport: string | null;
    team: string | null;
    location: string | null;
    website: string | null;
    bio: string | null;
    avatarUrl: string | null;
    coverImageUrl: string | null;
    position: string | null;
    height: string | null;
    weight: string | null;
    profile: {
      headline: string | null;
      summary: string | null;
      experience: unknown;
      education: unknown;
      skills: string[];
      achievements: unknown;
      certifications: string[];
      languages: string[];
      availability: string;
      socialLinks: unknown;
    } | null;
  };
}

export function ProfileActions({
  profileUserId,
  currentUserId,
  isOwnProfile,
  connectionStatus: initialStatus,
  profileData,
}: ProfileActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const handleConnect = async () => {
    setActionLoading("connect");
    const result = await sendConnectionRequest(profileUserId);
    if (!result.error) {
      setStatus({
        status: "PENDING",
        connectionId: result.data?.id ?? null,
        isRequester: true,
      });
    }
    setActionLoading(null);
  };

  const handleAccept = async () => {
    if (!status?.connectionId) return;
    setActionLoading("accept");
    const result = await acceptConnectionRequest(status.connectionId);
    if (!result.error) {
      setStatus({
        status: "ACCEPTED",
        connectionId: status.connectionId,
        isRequester: false,
      });
    }
    setActionLoading(null);
  };

  const handleDecline = async () => {
    if (!status?.connectionId) return;
    setActionLoading("decline");
    const result = await declineConnectionRequest(status.connectionId);
    if (!result.error) {
      setStatus(null);
    }
    setActionLoading(null);
  };

  const handleRemove = async () => {
    if (!status?.connectionId) return;
    setActionLoading("remove");
    const result = await removeConnection(status.connectionId);
    if (!result.error) {
      setStatus(null);
    }
    setActionLoading(null);
  };

  const handleMessage = () => {
    router.push(`/messages?userId=${profileUserId}`);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/profile/${profileUserId}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      if (navigator.share) {
        navigator.share({
          title: profileData?.name ?? "Profile",
          url,
        });
      }
    }
  };

  if (isOwnProfile) {
    return (
      <>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setEditModalOpen(true)}>
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Profile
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
            QR Code
          </Button>
        </div>

        {profileData && (
          <ProfileEditModal
            user={{
              id: profileUserId,
              name: profileData.name,
              headline: profileData.headline,
              sport: profileData.sport,
              team: profileData.team,
              location: profileData.location,
              website: profileData.website,
              bio: profileData.bio,
              avatarUrl: profileData.avatarUrl,
              coverImageUrl: profileData.coverImageUrl,
              position: profileData.position,
              height: profileData.height,
              weight: profileData.weight,
              profile: profileData.profile,
            }}
            isOpen={editModalOpen}
            onClose={() => setEditModalOpen(false)}
          />
        )}

        <Modal
          isOpen={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
          title="QR Code"
          size="sm"
        >
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-white p-4 rounded-xl">
              <div className="w-48 h-48 flex items-center justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    `${typeof window !== "undefined" ? window.location.origin : ""}/profile/${profileUserId}`
                  )}&bgcolor=000000&color=ffffff`}
                  alt="QR Code"
                  className="w-full h-full"
                />
              </div>
            </div>
            <p className="text-sm text-gray-400 text-center">
              Scan to view {profileData?.name ?? "this"} profile
            </p>
          </div>
        </Modal>
      </>
    );
  }

  const isFollowing = false;

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        {!status || status.status === null ? (
          <Button onClick={handleConnect} disabled={actionLoading === "connect"}>
            <UserPlus className="h-4 w-4 mr-2" />
            {actionLoading === "connect" ? "Sending..." : "Connect"}
          </Button>
        ) : status.status === "PENDING" && status.isRequester ? (
          <Button variant="outline" disabled>
            <Clock className="h-4 w-4 mr-2" />
            Pending
          </Button>
        ) : status.status === "PENDING" && !status.isRequester ? (
          <>
            <Button
              onClick={handleAccept}
              disabled={actionLoading === "accept"}
              className="bg-green-600 hover:bg-green-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Accept
            </Button>
            <Button
              variant="outline"
              onClick={handleDecline}
              disabled={actionLoading === "decline"}
            >
              <X className="h-4 w-4 mr-2" />
              Decline
            </Button>
          </>
        ) : status.status === "ACCEPTED" ? (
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
        ) : null}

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
          QR Code
        </Button>
      </div>

      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Contact"
        size="sm"
      >
        <div className="space-y-4 py-2">
          <p className="text-sm text-gray-400">
            Reach out to {profileData?.name ?? "this user"} through one of these
            channels.
          </p>
          {profileData?.website && (
            <a
              href={profileData.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-lg bg-gray-800 hover:bg-gray-750 border border-gray-700 transition-colors"
            >
              <LinkIcon className="h-5 w-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">Website</p>
                <p className="text-xs text-gray-400 truncate">
                  {profileData.website}
                </p>
              </div>
            </a>
          )}
          {!profileData?.website && (
            <p className="text-sm text-gray-500 text-center py-4">
              No contact information available.
            </p>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="QR Code"
        size="sm"
      >
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="bg-white p-4 rounded-xl">
            <div className="w-48 h-48 flex items-center justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  `${typeof window !== "undefined" ? window.location.origin : ""}/profile/${profileUserId}`
                )}&bgcolor=000000&color=ffffff`}
                alt="QR Code"
                className="w-full h-full"
              />
            </div>
          </div>
          <p className="text-sm text-gray-400 text-center">
            Scan to view {profileData?.name ?? "this"} profile
          </p>
        </div>
      </Modal>
    </>
  );
}
