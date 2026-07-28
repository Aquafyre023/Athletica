"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Send, Link2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { applyToJob } from "@/actions/job";
import type { JobWithPoster } from "@/types";

interface JobApplyModalProps {
  job: JobWithPoster;
  isOpen: boolean;
  onClose: () => void;
  hasApplied: boolean;
}

export function JobApplyModal({ job, isOpen, onClose, hasApplied }: JobApplyModalProps) {
  const router = useRouter();
  const [coverLetter, setCoverLetter] = React.useState("");
  const [resumeUrl, setResumeUrl] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setCoverLetter("");
      setResumeUrl("");
      setSuccess(false);
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await applyToJob(
      job.id,
      coverLetter || undefined,
      resumeUrl || undefined
    );

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
    router.refresh();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Apply for this Position" size="lg">
      {hasApplied ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="h-12 w-12 rounded-full bg-green-500/15 flex items-center justify-center mb-4">
            <Check className="h-6 w-6 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">You&apos;ve already applied</h3>
          <p className="text-sm text-muted-foreground mt-1">
            You have already submitted an application for <strong>{job.title}</strong> at{' '}
            <strong>{job.company}</strong>.
          </p>
          <Button variant="outline" className="mt-4" onClick={onClose}>
            Close
          </Button>
        </div>
      ) : success ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="h-12 w-12 rounded-full bg-green-500/15 flex items-center justify-center mb-4">
            <Check className="h-6 w-6 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Application Submitted</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Your application for <strong>{job.title}</strong> at{' '}
            <strong>{job.company}</strong> has been sent successfully.
          </p>
          <Button className="mt-4" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="rounded-lg bg-secondary border border-border px-4 py-3">
            <p className="text-sm text-muted-foreground">Applying to:</p>
            <p className="font-medium text-foreground">{job.title}</p>
            <p className="text-sm text-muted-foreground">{job.company}</p>
          </div>

          <Textarea
            label="Cover Letter (optional)"
            placeholder="Tell the employer why you're a great fit for this role..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={6}
          />

          <Input
            label="Resume URL (optional)"
            icon={Link2}
            placeholder="https://your-resume-link.com"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              <Send className="h-4 w-4 mr-2" />
              Submit Application
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
