"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import type {
  CreatePostInput,
  FeedFilter,
  PaginatedResponse,
  PostWithAuthor,
} from "@/types";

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

export async function createPost(input: CreatePostInput) {
  try {
    const user = await getCurrentUser();
    const post = await prisma.post.create({
      data: {
        authorId: user.id,
        content: input.content,
        imageUrl: input.imageUrl,
        videoUrl: input.videoUrl,
        type: input.type ?? "TEXT",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
          },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });
    revalidatePath("/feed");
    return { data: post, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to create post",
    };
  }
}

export async function deletePost(postId: string) {
  try {
    const user = await getCurrentUser();
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new Error("Post not found");
    if (post.authorId !== user.id) throw new Error("Not authorized");
    await prisma.post.delete({ where: { id: postId } });
    revalidatePath("/feed");
    return { data: null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to delete post",
    };
  }
}

export async function likePost(postId: string) {
  try {
    const user = await getCurrentUser();
    const existing = await prisma.postLike.findUnique({
      where: { userId_postId: { userId: user.id, postId } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.postLike.delete({ where: { id: existing.id } }),
        prisma.post.update({
          where: { id: postId },
          data: { likesCount: { decrement: 1 } },
        }),
      ]);
      const post = await prisma.post.findUnique({
        where: { id: postId },
        select: { likesCount: true },
      });
      return { data: { liked: false, likesCount: post?.likesCount ?? 0 }, error: null };
    }

    await prisma.$transaction([
      prisma.postLike.create({ data: { userId: user.id, postId } }),
      prisma.post.update({
        where: { id: postId },
        data: { likesCount: { increment: 1 } },
      }),
    ]);

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true, likesCount: true },
    });

    if (post && post.authorId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: post.authorId,
          type: "POST_LIKE",
          title: "New Like",
          content: `${user.name ?? "Someone"} liked your post`,
          relatedUserId: user.id,
          relatedPostId: postId,
        },
      });
    }

    return { data: { liked: true, likesCount: post?.likesCount ?? 0 }, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to like post",
    };
  }
}

export async function savePost(postId: string) {
  try {
    const user = await getCurrentUser();
    const existing = await prisma.savedPost.findUnique({
      where: { userId_postId: { userId: user.id, postId } },
    });

    if (existing) {
      await prisma.savedPost.delete({ where: { id: existing.id } });
      return { data: { saved: false }, error: null };
    }

    await prisma.savedPost.create({ data: { userId: user.id, postId } });
    return { data: { saved: true }, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to save post",
    };
  }
}

export async function getPosts(
  page = 1,
  pageSize = 10,
  filter?: FeedFilter,
) {
  try {
    const user = await getCurrentUser();
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (filter?.type) where.type = filter.type;
    if (filter?.sport) where.author = { sport: filter.sport };
    if (filter?.authorId) where.authorId = filter.authorId;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              role: true,
              sport: true,
              team: true,
            },
          },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.post.count({ where }),
    ]);

    const postIds = posts.map((p: { id: string }) => p.id);

    const [likes, saves] = await Promise.all([
      prisma.postLike.findMany({
        where: { userId: user.id, postId: { in: postIds } },
        select: { postId: true },
      }),
      prisma.savedPost.findMany({
        where: { userId: user.id, postId: { in: postIds } },
        select: { postId: true },
      }),
    ]);

    const likedSet = new Set(likes.map((l: { postId: string }) => l.postId));
    const savedSet = new Set(saves.map((s: { postId: string }) => s.postId));

    const enriched = posts.map((post: { id: string; [key: string]: unknown }) => ({
      ...post,
      likedByMe: likedSet.has(post.id),
      savedByMe: savedSet.has(post.id),
    }));

    return {
      data: enriched as PostWithAuthor[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: skip + posts.length < total,
      error: null,
    };
  } catch (error) {
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
      hasMore: false,
      error:
        error instanceof Error ? error.message : "Failed to fetch posts",
    };
  }
}

export async function getPostById(postId: string) {
  try {
    const user = await getCurrentUser();
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
            sport: true,
            team: true,
          },
        },
        likes: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
        comments: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true, role: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!post) throw new Error("Post not found");

    const [likedByMe, savedByMe] = await Promise.all([
      prisma.postLike.findUnique({
        where: { userId_postId: { userId: user.id, postId } },
      }),
      prisma.savedPost.findUnique({
        where: { userId_postId: { userId: user.id, postId } },
      }),
    ]);

    return {
      data: {
        ...post,
        likedByMe: !!likedByMe,
        savedByMe: !!savedByMe,
      } as PostWithAuthor,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to fetch post",
    };
  }
}

export async function addComment(
  postId: string,
  content: string,
  parentCommentId?: string,
) {
  try {
    const user = await getCurrentUser();

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new Error("Post not found");

    const comment = await prisma.$transaction([
      prisma.comment.create({
        data: {
          authorId: user.id,
          postId,
          content,
          parentCommentId: parentCommentId ?? null,
        },
        include: {
          author: { select: { id: true, name: true, avatarUrl: true, role: true } },
        },
      }),
      prisma.post.update({
        where: { id: postId },
        data: { commentsCount: { increment: 1 } },
      }),
    ]);

    if (post.authorId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: post.authorId,
          type: "POST_COMMENT",
          title: "New Comment",
          content: `${user.name ?? "Someone"} commented on your post`,
          relatedUserId: user.id,
          relatedPostId: postId,
        },
      });
    }

    return { data: comment[0], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "Failed to add comment",
    };
  }
}

export async function getPostComments(postId: string, page = 1, pageSize = 20) {
  try {
    const skip = (page - 1) * pageSize;

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { postId, parentCommentId: null },
        include: {
          author: {
            select: { id: true, name: true, avatarUrl: true, role: true },
          },
          replies: {
            include: {
              author: {
                select: { id: true, name: true, avatarUrl: true, role: true },
              },
            },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.comment.count({ where: { postId, parentCommentId: null } }),
    ]);

    return {
      data: comments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      error: null,
    };
  } catch (error) {
    return {
      data: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
      error: error instanceof Error ? error.message : "Failed to fetch comments",
    };
  }
}
