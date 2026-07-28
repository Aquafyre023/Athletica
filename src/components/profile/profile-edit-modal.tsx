"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  X,
  Plus,
  Camera,
  Upload,
  Globe,
  Hash,
  Link2,
  Play,
} from "lucide-react";
import { updateProfile, updateUser } from "@/actions/profile";
import { AVAILABILITY_OPTIONS, SPORTS } from "@/lib/constants";
import type { ExperienceEntry, EducationEntry, AchievementEntry } from "@/types";

interface ProfileEditModalProps {
  user: {
    id: string;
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
      certifications: string[];
      languages: string[];
      availability: string;
      socialLinks: unknown;
      achievements: unknown;
    } | null;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileEditModal({
  user,
  isOpen,
  onClose,
}: ProfileEditModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(user.name ?? "");
  const [headline, setHeadline] = useState(
    user.profile?.headline ?? user.headline ?? ""
  );
  const [sport, setSport] = useState(user.sport ?? "");
  const [team, setTeam] = useState(user.team ?? "");
  const [location, setLocation] = useState(user.location ?? "");
  const [website, setWebsite] = useState(user.website ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [position, setPosition] = useState(user.position ?? "");
  const [height, setHeight] = useState(user.height ?? "");
  const [weight, setWeight] = useState(user.weight ?? "");

  const [summary, setSummary] = useState(user.profile?.summary ?? "");
  const [availability, setAvailability] = useState(
    user.profile?.availability ?? "NOT_AVAILABLE"
  );

  const [experience, setExperience] = useState<ExperienceEntry[]>(
    (user.profile?.experience as ExperienceEntry[] | null) ?? []
  );
  const [education, setEducation] = useState<EducationEntry[]>(
    (user.profile?.education as EducationEntry[] | null) ?? []
  );
  const [achievements, setAchievements] = useState<AchievementEntry[]>(
    (user.profile?.achievements as AchievementEntry[] | null) ?? []
  );
  const [skills, setSkills] = useState<string[]>(user.profile?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");

  const socialLinks = (user.profile?.socialLinks as Record<string, string>) ?? {};
  const [twitter, setTwitter] = useState(socialLinks.twitter ?? "");
  const [instagram, setInstagram] = useState(socialLinks.instagram ?? "");
  const [linkedin, setLinkedin] = useState(socialLinks.linkedin ?? "");
  const [youtube, setYoutube] = useState(socialLinks.youtube ?? "");

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setError(null);
    startTransition(async () => {
      const [userResult, profileResult] = await Promise.all([
        updateUser({
          name: name || undefined,
          sport: sport || undefined,
          team: team || undefined,
          location: location || undefined,
          website: website || undefined,
          bio: bio || undefined,
          position: position || undefined,
          height: height || undefined,
          weight: weight || undefined,
        }),
        updateProfile({
          headline: headline || undefined,
          summary: summary || undefined,
          availability: availability as
            | "OPEN_TO_WORK"
            | "OPEN_TO_CONNECT"
            | "NOT_AVAILABLE",
          experience: experience.length > 0 ? experience : undefined,
          education: education.length > 0 ? education : undefined,
          skills,
          achievements: achievements.length > 0 ? achievements : undefined,
          socialLinks: {
            twitter: twitter || undefined,
            instagram: instagram || undefined,
            linkedin: linkedin || undefined,
            youtube: youtube || undefined,
          },
        }),
      ]);

      if (userResult.error) {
        setError(userResult.error);
        return;
      }
      if (profileResult.error) {
        setError(profileResult.error);
        return;
      }

      onClose();
      router.refresh();
    });
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const addExperience = () => {
    setExperience([
      ...experience,
      {
        title: "",
        company: "",
        startDate: "",
        location: "",
        endDate: "",
        description: "",
        currentlyHere: false,
      },
    ]);
  };

  const updateExperience = (
    index: number,
    field: keyof ExperienceEntry,
    value: string | boolean
  ) => {
    const updated = [...experience];
    (updated[index] as Record<string, unknown>)[field] = value;
    setExperience(updated);
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_, i) => i !== index));
  };

  const addEducation = () => {
    setEducation([
      ...education,
      {
        school: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  };

  const updateEducation = (
    index: number,
    field: keyof EducationEntry,
    value: string
  ) => {
    const updated = [...education];
    (updated[index] as Record<string, unknown>)[field] = value;
    setEducation(updated);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  const addAchievement = () => {
    setAchievements([
      ...achievements,
      { title: "", date: "", description: "", organization: "" },
    ]);
  };

  const updateAchievement = (
    index: number,
    field: keyof AchievementEntry,
    value: string
  ) => {
    const updated = [...achievements];
    (updated[index] as Record<string, unknown>)[field] = value;
    setAchievements(updated);
  };

  const removeAchievement = (index: number) => {
    setAchievements(achievements.filter((_, i) => i !== index));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" size="lg">
      <Tabs defaultValue="basic">
        <TabsList className="w-full justify-start mb-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
        </TabsList>

        <ScrollArea maxHeight="60vh">
          <TabsContent value="basic">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div
                    className="w-20 h-20 rounded-full overflow-hidden bg-gray-800 border-2 border-gray-700 cursor-pointer"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-500">
                        <Camera className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 p-1 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    <Camera className="h-3 w-3" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Profile Picture
                  </p>
                  <p className="text-xs text-gray-400">
                    Click to upload a new photo
                  </p>
                </div>
              </div>

              <div className="relative">
                <div
                  className="h-32 rounded-lg overflow-hidden bg-gray-800 border border-gray-700 cursor-pointer"
                  onClick={() => coverInputRef.current?.click()}
                >
                  {coverPreview ? (
                    <img
                      src={coverPreview}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : user.coverImageUrl ? (
                    <img
                      src={user.coverImageUrl}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center gap-2 text-gray-500">
                      <Upload className="h-5 w-5" />
                      <span className="text-sm">Upload cover image</span>
                    </div>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverChange}
                />
              </div>

              <Input
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
              <Input
                label="Headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Pro Athlete | Football"
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-300">
                    Sport
                  </label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  placeholder="e.g. Quarterback"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Team"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  placeholder="e.g. Eagles"
                />
                <Input
                  label="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. New York, NY"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Input
                  label="Height"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="e.g. 6'2&quot;"
                />
                <Input
                  label="Weight"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 210 lbs"
                />
                <Input
                  label="Website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <Textarea
                label="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell others about yourself..."
                rows={3}
              />
            </div>
          </TabsContent>

          <TabsContent value="about">
            <div className="space-y-4">
              <Textarea
                label="Summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write a professional summary..."
                rows={4}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-300">
                  Availability
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="experience">
            <div className="space-y-4">
              {experience.map((exp, idx) => (
                <div
                  key={idx}
                  className="border border-gray-700 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-300">
                      Experience {idx + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Title"
                      value={exp.title}
                      onChange={(e) =>
                        updateExperience(idx, "title", e.target.value)
                      }
                      placeholder="Job title"
                    />
                    <Input
                      label="Company"
                      value={exp.company}
                      onChange={(e) =>
                        updateExperience(idx, "company", e.target.value)
                      }
                      placeholder="Company name"
                    />
                  </div>
                  <Input
                    label="Location"
                    value={exp.location ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, "location", e.target.value)
                    }
                    placeholder="Location"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Start Date"
                      value={exp.startDate}
                      onChange={(e) =>
                        updateExperience(idx, "startDate", e.target.value)
                      }
                      placeholder="MM/YYYY"
                    />
                    <Input
                      label="End Date"
                      value={exp.endDate ?? ""}
                      onChange={(e) =>
                        updateExperience(idx, "endDate", e.target.value)
                      }
                      placeholder="MM/YYYY"
                      disabled={exp.currentlyHere}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exp.currentlyHere ?? false}
                      onChange={(e) =>
                        updateExperience(
                          idx,
                          "currentlyHere",
                          e.target.checked
                        )
                      }
                      className="rounded border-gray-600 bg-gray-800 text-blue-600 focus:ring-blue-500"
                    />
                    Currently working here
                  </label>
                  <Textarea
                    label="Description"
                    value={exp.description ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, "description", e.target.value)
                    }
                    placeholder="Describe your role..."
                    rows={2}
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addExperience}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Experience
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="education">
            <div className="space-y-4">
              {education.map((edu, idx) => (
                <div
                  key={idx}
                  className="border border-gray-700 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-300">
                      Education {idx + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeEducation(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Input
                    label="School"
                    value={edu.school}
                    onChange={(e) =>
                      updateEducation(idx, "school", e.target.value)
                    }
                    placeholder="School or university"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Degree"
                      value={edu.degree ?? ""}
                      onChange={(e) =>
                        updateEducation(idx, "degree", e.target.value)
                      }
                      placeholder="e.g. Bachelor's"
                    />
                    <Input
                      label="Field of Study"
                      value={edu.fieldOfStudy ?? ""}
                      onChange={(e) =>
                        updateEducation(idx, "fieldOfStudy", e.target.value)
                      }
                      placeholder="e.g. Sports Science"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Start Date"
                      value={edu.startDate}
                      onChange={(e) =>
                        updateEducation(idx, "startDate", e.target.value)
                      }
                      placeholder="MM/YYYY"
                    />
                    <Input
                      label="End Date"
                      value={edu.endDate ?? ""}
                      onChange={(e) =>
                        updateEducation(idx, "endDate", e.target.value)
                      }
                      placeholder="MM/YYYY"
                    />
                  </div>
                  <Textarea
                    label="Description"
                    value={edu.description ?? ""}
                    onChange={(e) =>
                      updateEducation(idx, "description", e.target.value)
                    }
                    placeholder="Additional details..."
                    rows={2}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addEducation}>
                <Plus className="h-4 w-4 mr-2" />
                Add Education
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="achievements">
            <div className="space-y-4">
              {achievements.map((ach, idx) => (
                <div
                  key={idx}
                  className="border border-gray-700 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-300">
                      Achievement {idx + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeAchievement(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Input
                    label="Title"
                    value={ach.title}
                    onChange={(e) =>
                      updateAchievement(idx, "title", e.target.value)
                    }
                    placeholder="e.g. State Championship Winner"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Date"
                      value={ach.date}
                      onChange={(e) =>
                        updateAchievement(idx, "date", e.target.value)
                      }
                      placeholder="MM/YYYY"
                    />
                    <Input
                      label="Organization"
                      value={ach.organization ?? ""}
                      onChange={(e) =>
                        updateAchievement(idx, "organization", e.target.value)
                      }
                      placeholder="e.g. NCAA"
                    />
                  </div>
                  <Textarea
                    label="Description"
                    value={ach.description ?? ""}
                    onChange={(e) =>
                      updateAchievement(idx, "description", e.target.value)
                    }
                    placeholder="Describe the achievement..."
                    rows={2}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addAchievement}>
                <Plus className="h-4 w-4 mr-2" />
                Add Achievement
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="skills">
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Type a skill and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" onClick={addSkill} variant="outline">
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="default" className="pr-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-1 hover:text-red-400"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              {skills.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No skills added yet.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="social">
            <div className="space-y-4">
              <Input
                label="Twitter / X"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://twitter.com/..."
                icon={Globe}
              />
              <Input
                label="Instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/..."
                icon={Hash}
              />
              <Input
                label="LinkedIn"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                icon={Link2}
              />
              <Input
                label="YouTube"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/..."
                icon={Play}
              />
            </div>
          </TabsContent>
        </ScrollArea>

        {error && (
          <div className="mt-3 p-3 rounded-lg bg-red-900/30 border border-red-800">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-800">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isPending}>
            Save Changes
          </Button>
        </div>
      </Tabs>
    </Modal>
  );
}
