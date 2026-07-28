"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Trophy,
  User,
  Briefcase,
  Check,
  ChevronRight,
  ChevronLeft,
  Plus,
  X,
  GraduationCap,
  Building2,
  Calendar,
  Ruler,
  Weight,
  Dumbbell,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ROLES, SPORTS, AVAILABILITY_OPTIONS, POSITIONS } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ExperienceEntry {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyHere: boolean;
  description: string;
}

interface EducationEntry {
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
}

const roleIcons: Record<string, React.ElementType> = {
  ATHLETE: Trophy,
  COACH: Dumbbell,
  SCOUT: Briefcase,
  TOURNAMENT_ORGANIZER: Calendar,
};

const steps = [
  { number: 1, title: "Basic Info", icon: User },
  { number: 2, title: "Profile Details", icon: Briefcase },
  { number: 3, title: "Experience", icon: Building2 },
  { number: 4, title: "Review", icon: Check },
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [role, setRole] = React.useState("");
  const [sport, setSport] = React.useState("");
  const [position, setPosition] = React.useState("");
  const [team, setTeam] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [weight, setWeight] = React.useState("");
  const [age, setAge] = React.useState("");

  const [headline, setHeadline] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>([]);
  const [skillInput, setSkillInput] = React.useState("");
  const [availability, setAvailability] = React.useState("NOT_AVAILABLE");

  const [experiences, setExperiences] = React.useState<ExperienceEntry[]>([]);
  const [education, setEducation] = React.useState<EducationEntry[]>([]);

  const [editingExperience, setEditingExperience] = React.useState<ExperienceEntry | null>(null);
  const [editingEducation, setEditingEducation] = React.useState<EducationEntry | null>(null);
  const [showExperienceForm, setShowExperienceForm] = React.useState(false);
  const [showEducationForm, setShowEducationForm] = React.useState(false);

  const availablePositions = sport ? POSITIONS[sport] || [] : [];

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleExperienceSubmit = () => {
    if (!editingExperience) return;
    if (editingExperience.title && editingExperience.company && editingExperience.startDate) {
      setExperiences([...experiences, editingExperience]);
      setEditingExperience(null);
      setShowExperienceForm(false);
    }
  };

  const handleEducationSubmit = () => {
    if (!editingEducation) return;
    if (editingEducation.school && editingEducation.startDate) {
      setEducation([...education, editingEducation]);
      setEditingEducation(null);
      setShowEducationForm(false);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("No authenticated user found");
        return;
      }

      const profileResponse = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.user_metadata?.name,
          role,
          sport,
          position,
          team,
          location,
          height,
          weight,
          age,
          headline,
          summary,
          skills,
          availability,
          experience: experiences,
          education,
        }),
      });

      if (!profileResponse.ok) {
        const profileData = await profileResponse.json();
        setError(profileData.error || "Failed to save profile");
        return;
      }

      router.push("/feed");
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return role !== "";
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-foreground">Athletica</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Set up your profile
          </h1>
          <p className="text-muted-foreground">
            Tell us about yourself to get started
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className={cn(
                  "flex items-center gap-2",
                  currentStep >= step.number ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors",
                    currentStep >= step.number
                      ? "bg-primary text-white border-primary"
                      : "bg-secondary text-muted-foreground border-border"
                  )}
                >
                  {currentStep > step.number ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    step.number
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium">
                  {step.title}
                </span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full gradient-bg rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-6">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-4">
                    What best describes your role?
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {ROLES.map((r) => {
                      const IconComp = roleIcons[r.value] || User;
                      return (
                        <button
                          key={r.value}
                          onClick={() => setRole(r.value)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                            role === r.value
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-secondary text-muted-foreground hover:border-muted-foreground"
                          )}
                        >
                          <IconComp className="h-6 w-6" />
                          <span className="text-xs font-medium text-center">
                            {r.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Sport
                    </label>
                    <select
                      value={sport}
                      onChange={(e) => { setSport(e.target.value); setPosition(""); }}
                      className="flex h-10 w-full rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                    >
                      <option value="">Select a sport</option>
                      {SPORTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {availablePositions.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">
                        Position
                      </label>
                      <select
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                      >
                        <option value="">Select position</option>
                        {availablePositions.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Team / Organization"
                    placeholder="e.g. LA Lakers"
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                  />
                  <Input
                    label="Location"
                    placeholder="e.g. Los Angeles, CA"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                {role === "ATHLETE" && (
                  <div className="grid grid-cols-3 gap-4">
                    <Input
                      label="Height"
                      icon={Ruler}
                      placeholder="e.g. 6'2&quot;"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                    />
                    <Input
                      label="Weight"
                      icon={Weight}
                      placeholder="e.g. 185 lbs"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                    />
                    <Input
                      label="Age"
                      placeholder="e.g. 25"
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <Input
                  label="Headline"
                  placeholder="e.g. Professional Soccer Coach | UEFA Pro License"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />

                <Textarea
                  label="Summary"
                  placeholder="Tell us about your experience and what you're looking for..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Skills
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a skill"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddSkill}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {skills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="gap-1 pr-1"
                        >
                          {skill}
                          <button
                            onClick={() => handleRemoveSkill(skill)}
                            className="ml-1 p-0.5 rounded-full hover:bg-muted-foreground/20 transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Availability
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setAvailability(opt.value)}
                        className={cn(
                          "p-3 rounded-lg border-2 text-sm font-medium transition-all text-center",
                          availability === opt.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border text-muted-foreground hover:border-muted-foreground"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Experience</h2>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingExperience({
                          title: "", company: "", location: "", startDate: "", endDate: "", currentlyHere: false, description: "",
                        });
                        setShowExperienceForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </Button>
                  </div>

                  {experiences.length > 0 && (
                    <div className="space-y-3">
                      {experiences.map((exp, i) => (
                        <div key={i} className="flex items-start justify-between p-3 rounded-lg bg-secondary border border-border">
                          <div>
                            <p className="font-medium text-foreground">{exp.title}</p>
                            <p className="text-sm text-muted-foreground">{exp.company}</p>
                            <p className="text-xs text-muted-foreground">{exp.startDate} - {exp.currentlyHere ? "Present" : exp.endDate}</p>
                          </div>
                          <button onClick={() => setExperiences(experiences.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showExperienceForm && editingExperience && (
                    <div className="mt-4 p-4 rounded-lg border border-border bg-secondary space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Title" placeholder="Job title" value={editingExperience.title} onChange={(e) => setEditingExperience({ ...editingExperience, title: e.target.value })} />
                        <Input label="Company" placeholder="Company name" value={editingExperience.company} onChange={(e) => setEditingExperience({ ...editingExperience, company: e.target.value })} />
                      </div>
                      <Input label="Location" placeholder="Location" value={editingExperience.location} onChange={(e) => setEditingExperience({ ...editingExperience, location: e.target.value })} />
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Start Date" type="date" value={editingExperience.startDate} onChange={(e) => setEditingExperience({ ...editingExperience, startDate: e.target.value })} />
                        <Input label="End Date" type="date" value={editingExperience.endDate} onChange={(e) => setEditingExperience({ ...editingExperience, endDate: e.target.value })} disabled={editingExperience.currentlyHere} />
                      </div>
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input type="checkbox" checked={editingExperience.currentlyHere} onChange={(e) => setEditingExperience({ ...editingExperience, currentlyHere: e.target.checked, endDate: e.target.checked ? "" : editingExperience.endDate })} className="rounded border-border" />
                        Currently work here
                      </label>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => { setEditingExperience(null); setShowExperienceForm(false); }}>Cancel</Button>
                        <Button type="button" size="sm" onClick={handleExperienceSubmit}>Add</Button>
                      </div>
                    </div>
                  )}

                  {!showExperienceForm && experiences.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No experience added yet</p>
                  )}
                </div>

                <div className="border-t border-border pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Education</h2>
                    <Button type="button" variant="outline" size="sm" onClick={() => { setEditingEducation({ school: "", degree: "", fieldOfStudy: "", startDate: "", endDate: "" }); setShowEducationForm(true); }}>
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </Button>
                  </div>

                  {education.length > 0 && (
                    <div className="space-y-3">
                      {education.map((edu, i) => (
                        <div key={i} className="flex items-start justify-between p-3 rounded-lg bg-secondary border border-border">
                          <div>
                            <p className="font-medium text-foreground">{edu.school}</p>
                            {edu.degree && <p className="text-sm text-muted-foreground">{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}</p>}
                            <p className="text-xs text-muted-foreground">{edu.startDate} - {edu.endDate || "Present"}</p>
                          </div>
                          <button onClick={() => setEducation(education.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showEducationForm && editingEducation && (
                    <div className="mt-4 p-4 rounded-lg border border-border bg-secondary space-y-3">
                      <Input label="School" placeholder="School or university" value={editingEducation.school} onChange={(e) => setEditingEducation({ ...editingEducation, school: e.target.value })} />
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Degree" placeholder="e.g. Bachelor's" value={editingEducation.degree} onChange={(e) => setEditingEducation({ ...editingEducation, degree: e.target.value })} />
                        <Input label="Field of Study" placeholder="e.g. Sports Science" value={editingEducation.fieldOfStudy} onChange={(e) => setEditingEducation({ ...editingEducation, fieldOfStudy: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Start Date" type="date" value={editingEducation.startDate} onChange={(e) => setEditingEducation({ ...editingEducation, startDate: e.target.value })} />
                        <Input label="End Date" type="date" value={editingEducation.endDate} onChange={(e) => setEditingEducation({ ...editingEducation, endDate: e.target.value })} />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={() => { setEditingEducation(null); setShowEducationForm(false); }}>Cancel</Button>
                        <Button type="button" size="sm" onClick={handleEducationSubmit}>Add</Button>
                      </div>
                    </div>
                  )}

                  {!showEducationForm && education.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No education added yet</p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-foreground">Review your profile</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-secondary">
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Role</h3>
                    <p className="text-foreground">{ROLES.find((r) => r.value === role)?.label || role}</p>
                  </div>
                  {sport && (
                    <div className="p-4 rounded-lg bg-secondary">
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Sport</h3>
                      <p className="text-foreground">{sport}</p>
                    </div>
                  )}
                  {headline && (
                    <div className="p-4 rounded-lg bg-secondary">
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Headline</h3>
                      <p className="text-foreground">{headline}</p>
                    </div>
                  )}
                  {skills.length > 0 && (
                    <div className="p-4 rounded-lg bg-secondary">
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Skills</h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {skills.map((skill) => (
                          <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between mt-6">
          <Button variant="outline" onClick={() => setCurrentStep((s) => Math.max(1, s - 1))} disabled={currentStep === 1}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>

          {currentStep < steps.length ? (
            <Button onClick={() => setCurrentStep((s) => Math.min(steps.length, s + 1))} disabled={!canProceed()}>
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleComplete} loading={loading} className="gradient-bg text-white">
              Complete Setup
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
