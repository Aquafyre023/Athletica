"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JOB_TYPES, JOB_CATEGORIES, SPORTS } from "@/lib/constants";
import { createJob, type CreateJobInput } from "@/actions/job";

interface JobCreateClientProps {
  userId: string;
}

export function JobCreateClient({ userId }: JobCreateClientProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<CreateJobInput["type"]>("FULL_TIME");
  const [category, setCategory] = useState<CreateJobInput["category"]>("COACHING");
  const [sport, setSport] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [salaryCurrency, setSalaryCurrency] = useState("USD");
  const [applicationUrl, setApplicationUrl] = useState("");
  const [applicationEmail, setApplicationEmail] = useState("");
  const [deadline, setDeadline] = useState("");

  const [requirements, setRequirements] = useState<string[]>([""]);
  const [benefits, setBenefits] = useState<string[]>([""]);

  const addRequirement = () => setRequirements([...requirements, ""]);
  const removeRequirement = (i: number) => {
    if (requirements.length > 1) setRequirements(requirements.filter((_, idx) => idx !== i));
  };
  const updateRequirement = (i: number, val: string) => {
    const next = [...requirements];
    next[i] = val;
    setRequirements(next);
  };

  const addBenefit = () => setBenefits([...benefits, ""]);
  const removeBenefit = (i: number) => {
    if (benefits.length > 1) setBenefits(benefits.filter((_, idx) => idx !== i));
  };
  const updateBenefit = (i: number, val: string) => {
    const next = [...benefits];
    next[i] = val;
    setBenefits(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !company.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const result = await createJob({
      title: title.trim(),
      description: description.trim(),
      company: company.trim(),
      location: location.trim() || undefined,
      type,
      category,
      sport: sport || undefined,
      salaryMin: salaryMin ? parseInt(salaryMin) : undefined,
      salaryMax: salaryMax ? parseInt(salaryMax) : undefined,
      salaryCurrency,
      requirements: requirements.filter((r) => r.trim()),
      benefits: benefits.filter((b) => b.trim()),
      applicationUrl: applicationUrl.trim() || undefined,
      applicationEmail: applicationEmail.trim() || undefined,
      deadline: deadline || undefined,
    });

    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
    } else {
      router.push("/jobs");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Post a Job</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Create a new job or opportunity in sports
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <Input
              label="Job Title *"
              placeholder="e.g., Head Basketball Coach"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <Textarea
              label="Description *"
              placeholder="Describe the role, responsibilities, and ideal candidate..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Company / Organization *"
                placeholder="e.g., Nike Academy"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
              <Input
                label="Location"
                placeholder="e.g., Los Angeles, CA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Employment Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as CreateJobInput["type"])}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  {JOB_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CreateJobInput["category"])}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Sport
                </label>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  <option value="">Any sport</option>
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compensation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Min Salary"
                type="number"
                placeholder="e.g., 50000"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                min="0"
              />
              <Input
                label="Max Salary"
                type="number"
                placeholder="e.g., 120000"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                min="0"
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Currency
                </label>
                <select
                  value={salaryCurrency}
                  onChange={(e) => setSalaryCurrency(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (&euro;)</option>
                  <option value="GBP">GBP (&pound;)</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {requirements.map((req, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  placeholder={`Requirement ${i + 1}`}
                  value={req}
                  onChange={(e) => updateRequirement(i, e.target.value)}
                />
                {requirements.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRequirement(i)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addRequirement}>
              <Plus className="h-4 w-4 mr-1" /> Add Requirement
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Benefits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {benefits.map((benefit, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  placeholder={`Benefit ${i + 1}`}
                  value={benefit}
                  onChange={(e) => updateBenefit(i, e.target.value)}
                />
                {benefits.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBenefit(i)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addBenefit}>
              <Plus className="h-4 w-4 mr-1" /> Add Benefit
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application & Deadline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="External Application URL"
                type="url"
                placeholder="https://..."
                value={applicationUrl}
                onChange={(e) => setApplicationUrl(e.target.value)}
              />
              <Input
                label="Application Email"
                type="email"
                placeholder="jobs@example.com"
                value={applicationEmail}
                onChange={(e) => setApplicationEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Application Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full h-10 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!title.trim() || !description.trim() || !company.trim() || isSubmitting}
            loading={isSubmitting}
          >
            <Briefcase className="h-4 w-4 mr-2" />
            Post Job
          </Button>
        </div>
      </form>
    </div>
  );
}
