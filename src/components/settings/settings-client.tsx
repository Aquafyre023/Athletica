"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Shield,
  Bell,
  CreditCard,
  Trash2,
  Save,
  Camera,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { SPORTS } from "@/lib/constants";
import { updateUser } from "@/actions/profile";
import { updatePassword, deleteAccount } from "@/actions/settings";

interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  coverImageUrl: string | null;
  bio: string | null;
  role: string;
  sport: string | null;
  position: string | null;
  location: string | null;
  phone: string | null;
  website: string | null;
  subscriptionTier: string;
}

interface SettingsClientProps {
  user: UserData;
}

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "danger", label: "Danger Zone", icon: Trash2 },
] as const;

const PLAN_LABELS: Record<string, string> = {
  FREE: "Free",
  ATHLETE_PRO: "Athlete Pro",
  COACH_PRO: "Coach Pro",
  SCOUT_PRO: "Scout Pro",
  ORGANIZER_PRO: "Organizer Pro",
};

export function SettingsClient({ user }: SettingsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  const [name, setName] = useState(user.name ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [sport, setSport] = useState(user.sport ?? "");
  const [position, setPosition] = useState(user.position ?? "");
  const [locationInput, setLocation] = useState(user.location ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [website, setWebsite] = useState(user.website ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [connectionNotifs, setConnectionNotifs] = useState(true);
  const [messageNotifs, setMessageNotifs] = useState(true);
  const [tournamentNotifs, setTournamentNotifs] = useState(true);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    await updateUser({
      name: name.trim() || undefined,
      bio: bio.trim() || undefined,
      sport: sport || undefined,
      position: position.trim() || undefined,
      location: locationInput.trim() || undefined,
      website: website.trim() || undefined,
    });
    setIsSaving(false);
  };

  const handleSavePassword = async () => {
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword) {
      setPasswordError("Please fill in all fields");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    const result = await updatePassword(currentPassword, newPassword);
    if (result.error) {
      setPasswordError(result.error);
    } else {
      setPasswordSuccess("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user.email) return;
    await deleteAccount();
    router.push("/");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">
          Manage your account settings
        </p>
      </div>

      <div className="flex gap-6">
        <div className="hidden sm:block w-48 shrink-0">
          <nav className="space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-gray-800 text-white"
                      : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex-1 min-w-0">
          <div className="sm:hidden flex gap-1 overflow-x-auto pb-2 mb-4">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "bg-gray-800 text-white"
                      : "text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "profile" && (
            <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white">
                Profile Information
              </h2>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="h-20 w-20 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center overflow-hidden">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt="Avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-gray-500" />
                    )}
                  </div>
                  <button className="absolute -bottom-1 -right-1 p-1.5 bg-blue-600 rounded-full text-white hover:bg-blue-700 transition-colors">
                    <Camera className="h-3 w-3" />
                  </button>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Profile Photo
                  </p>
                  <p className="text-xs text-gray-400">
                    JPG, PNG or WebP. Max 5MB.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  inputClassName="bg-gray-800 border-gray-700 text-white"
                />
                <Input
                  label="Email"
                  value={user.email ?? ""}
                  disabled
                  inputClassName="bg-gray-800 border-gray-700 text-gray-500"
                />
              </div>

              <Textarea
                label="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Tell us about yourself..."
                inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Sport
                  </label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="w-full h-10 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select sport</option>
                    {SPORTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g., Point Guard"
                  inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Location"
                  value={locationInput}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Mumbai, India"
                  inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                />
                <Input
                  label="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                />
              </div>

              <Input
                label="Website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              />

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleSaveProfile}
                  loading={isSaving}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </Card>
          )}

          {activeTab === "account" && (
            <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white">
                Change Password
              </h2>

              <div className="relative">
                <Input
                  label="Current Password"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  inputClassName="bg-gray-800 border-gray-700 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-200"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="New Password"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  inputClassName="bg-gray-800 border-gray-700 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-200"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                inputClassName="bg-gray-800 border-gray-700 text-white"
              />

              {passwordError && (
                <p className="text-sm text-red-400">{passwordError}</p>
              )}
              {passwordSuccess && (
                <p className="text-sm text-green-400">{passwordSuccess}</p>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleSavePassword}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Update Password
                </Button>
              </div>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white">
                Notification Preferences
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Email Notifications
                    </p>
                    <p className="text-xs text-gray-400">
                      Receive notifications via email
                    </p>
                  </div>
                  <button
                    onClick={() => setEmailNotifications(!emailNotifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      emailNotifications ? "bg-blue-600" : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        emailNotifications ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Push Notifications
                    </p>
                    <p className="text-xs text-gray-400">
                      Receive push notifications on your device
                    </p>
                  </div>
                  <button
                    onClick={() => setPushNotifications(!pushNotifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      pushNotifications ? "bg-blue-600" : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        pushNotifications ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Connection Requests
                    </p>
                    <p className="text-xs text-gray-400">
                      When someone sends you a connection request
                    </p>
                  </div>
                  <button
                    onClick={() => setConnectionNotifs(!connectionNotifs)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      connectionNotifs ? "bg-blue-600" : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        connectionNotifs ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <div>
                    <p className="text-sm font-medium text-white">Messages</p>
                    <p className="text-xs text-gray-400">
                      When you receive a new message
                    </p>
                  </div>
                  <button
                    onClick={() => setMessageNotifs(!messageNotifs)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      messageNotifs ? "bg-blue-600" : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        messageNotifs ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Tournament Updates
                    </p>
                    <p className="text-xs text-gray-400">
                      Updates about tournaments you&apos;re registered for
                    </p>
                  </div>
                  <button
                    onClick={() => setTournamentNotifs(!tournamentNotifs)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      tournamentNotifs ? "bg-blue-600" : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        tournamentNotifs ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </Button>
              </div>
            </Card>
          )}

          {activeTab === "subscription" && (
            <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-white">
                Current Plan
              </h2>

              <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-white">
                        {PLAN_LABELS[user.subscriptionTier] ?? "Free"}
                      </h3>
                      <Badge
                        className={
                          user.subscriptionTier === "FREE"
                            ? "bg-gray-600 text-gray-200"
                            : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        }
                      >
                        {user.subscriptionTier === "FREE" ? "Current" : "Active"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      {user.subscriptionTier === "FREE"
                        ? "Upgrade to unlock premium features"
                        : "You have access to all features in your plan"}
                    </p>
                  </div>
                </div>
              </div>

              {user.subscriptionTier === "FREE" && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => router.push("/pricing")}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Upgrade Plan
                  </Button>
                </div>
              )}
            </Card>
          )}

          {activeTab === "danger" && (
            <Card className="bg-gray-900 border-red-500/20 p-6 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-red-400">
                  Danger Zone
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Irreversible actions. Please be certain.
                </p>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-5 space-y-3">
                <h3 className="text-sm font-semibold text-red-400">
                  Delete Account
                </h3>
                <p className="text-sm text-gray-400">
                  Permanently delete your account and all associated data. This
                  action cannot be undone.
                </p>
                <Button
                  variant="destructive"
                  onClick={() => setShowDeleteModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Account
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteConfirm("");
        }}
        title="Delete Account"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-300">
            This will permanently delete your account and all associated data.
            Type <span className="font-mono text-red-400">{user.email}</span> to
            confirm.
          </p>
          <Input
            placeholder="Type your email to confirm"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            inputClassName="bg-gray-800 border-gray-700 text-white"
          />
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false);
                setDeleteConfirm("");
              }}
              className="border-gray-700 text-gray-300"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteConfirm !== user.email}
              onClick={handleDeleteAccount}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
