"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type { JobWithPoster, JobSearchParams, PaginatedResponse } from "@/types";

async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Not authenticated");
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser) throw new Error("User not found");
  return dbUser;
}

export type CreateJobInput = {
  title: string;
  description: string;
  company: string;
  location?: string;
  type: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "VOLUNTEER";
  sport?: string;
  category: "COACHING" | "SCOUTING" | "MEDICAL" | "MEDIA" | "MANAGEMENT" | "TRAINING" | "FACILITY";
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  requirements?: string[];
  benefits?: string[];
  applicationUrl?: string;
  applicationEmail?: string;
  deadline?: string;
};

export async function createJob(input: CreateJobInput) {
  try {
    const user = await getCurrentUser();
    const job = await prisma.job.create({
      data: {
        posterId: user.id,
        title: input.title,
        description: input.description,
        company: input.company,
        location: input.location,
        type: input.type,
        sport: input.sport,
        category: input.category,
        salaryMin: input.salaryMin,
        salaryMax: input.salaryMax,
        salaryCurrency: input.salaryCurrency,
        requirements: input.requirements ?? [],
        benefits: input.benefits ?? [],
        applicationUrl: input.applicationUrl,
        applicationEmail: input.applicationEmail,
        deadline: input.deadline ? new Date(input.deadline) : null,
      },
      include: {
        poster: {
          select: { id: true, name: true, avatarUrl: true, role: true, team: true },
        },
        _count: { select: { applications: true } },
      },
    });
    revalidatePath("/jobs");
    return { data: job, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to create job",
    };
  }
}

export async function getJobs(
  params: JobSearchParams = {}
): Promise<PaginatedResponse<JobWithPoster>> {
  try {
    const {
      query,
      type,
      category,
      sport,
      location,
      isActive = true,
      page = 1,
      pageSize = 12,
    } = params;

    const where: Record<string, unknown> = {};
    if (isActive !== undefined) where.isActive = isActive;

    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { company: { contains: query, mode: "insensitive" } },
      ];
    }
    if (type) where.type = type;
    if (category) where.category = category;
    if (sport) where.sport = sport;
    if (location) where.location = { contains: location, mode: "insensitive" };

    const skip = (page - 1) * pageSize;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          poster: {
            select: { id: true, name: true, avatarUrl: true, role: true, team: true },
          },
          _count: { select: { applications: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.job.count({ where }),
    ]);

    return {
      data: jobs as JobWithPoster[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: skip + jobs.length < total,
    };
  } catch {
    return {
      data: [],
      total: 0,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 12,
      totalPages: 0,
      hasMore: false,
    };
  }
}

export async function getJobById(id: string) {
  try {
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        poster: {
          select: { id: true, name: true, avatarUrl: true, role: true, team: true },
        },
        _count: { select: { applications: true } },
      },
    });

    if (!job) return { data: null, error: "Job not found" };

    let hasApplied = false;
    try {
      const user = await getCurrentUser();
      const existing = await prisma.jobApplication.findUnique({
        where: { jobId_applicantId: { jobId: id, applicantId: user.id } },
      });
      hasApplied = !!existing;
    } catch {
      // Not authenticated or error — treat as not applied
    }

    return { data: { ...job, hasApplied }, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch job",
    };
  }
}

export async function applyToJob(
  jobId: string,
  coverLetter?: string,
  resumeUrl?: string
) {
  try {
    const user = await getCurrentUser();

    const existing = await prisma.jobApplication.findUnique({
      where: { jobId_applicantId: { jobId, applicantId: user.id } },
    });

    if (existing) {
      return { data: null, error: "You have already applied to this job" };
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId,
        applicantId: user.id,
        coverLetter: coverLetter || null,
        resumeUrl: resumeUrl || null,
      },
    });

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { posterId: true, title: true },
    });

    if (job) {
      await prisma.notification.create({
        data: {
          userId: job.posterId,
          type: "JOB_APPLICATION",
          title: "New Job Application",
          content: `${user.name ?? "Someone"} applied to "${job.title}"`,
          relatedUserId: user.id,
          relatedJobId: jobId,
        },
      });
    }

    revalidatePath("/jobs");
    revalidatePath(`/jobs/${jobId}`);
    return { data: application, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to apply to job",
    };
  }
}

export async function getJobApplications(jobId: string) {
  try {
    const user = await getCurrentUser();
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new Error("Job not found");
    if (job.posterId !== user.id) throw new Error("Not authorized");

    const applications = await prisma.jobApplication.findMany({
      where: { jobId },
      include: {
        applicant: {
          select: { id: true, name: true, avatarUrl: true, role: true, sport: true, team: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { data: applications, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch applications",
    };
  }
}

export async function getMyApplications() {
  try {
    const user = await getCurrentUser();
    const applications = await prisma.jobApplication.findMany({
      where: { applicantId: user.id },
      include: {
        job: {
          include: {
            poster: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { data: applications, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch applications",
    };
  }
}

export async function deleteJob(jobId: string) {
  try {
    const user = await getCurrentUser();
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new Error("Job not found");
    if (job.posterId !== user.id) throw new Error("Not authorized");

    await prisma.job.delete({ where: { id: jobId } });
    revalidatePath("/jobs");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to delete job",
    };
  }
}
