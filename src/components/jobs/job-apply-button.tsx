"use client";

import * as React from "react";
import { Briefcase, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobApplyModal } from "@/components/jobs/job-apply-modal";
import type { JobWithPoster } from "@/types";

interface JobApplyButtonProps {
  job: JobWithPoster;
  hasApplied: boolean;
}

export function JobApplyButton({ job, hasApplied }: JobApplyButtonProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <>
      {hasApplied ? (
        <Button variant="outline" disabled className="min-w-[160px]">
          <Check className="h-4 w-4 mr-2" />
          Application Submitted
        </Button>
      ) : (
        <Button onClick={() => setIsModalOpen(true)} className="min-w-[160px]">
          <Briefcase className="h-4 w-4 mr-2" />
          Apply Now
        </Button>
      )}
      <JobApplyModal
        job={job}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hasApplied={hasApplied}
      />
    </>
  );
}
