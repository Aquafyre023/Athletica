"use client";

import * as React from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Share2,
  Trash2,
  ChevronDown,
  ChevronUp,
  Send,
  BadgeCheck,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { PostWithAuthor, CommentWithAuthor } from "@/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

interface PostCardProps {
  post: PostWithAuthor;
  currentUserId: string;
  onDelete?: (postId: string) => void;
}

export function PostCard({ post, currentUserId, onDelete }: PostCardProps) {
  const supabase = createClient();

  const [likedByMe, setLikedByMe] = React.useState(post.likedByMe ?? false);
  const [likesCount, setLikesCount] = React.useState(post.likesCount);
  const [likeLoading, setLikeLoading] = React.useState(false);
  const [showComments, setShowComments] = React.useState(false);
  const [comments, setComments] = React.useState<CommentWithAuthor[]>(
    post.comments ?? []
  );
  const [commentText, setCommentText] = React.useState("");
  const [commentLoading, setCommentLoading] = React.useState(false);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const isOwnPost = post.author.id === currentUserId;

  const roleLabel =
    post.author.role.charAt(0) +
    post.author.role.slice(1).toLowerCase().replace(/_/g, " ");

  const timeAgo = formatDistanceToNowStrict(new Date(post.createdAt), {
    addSuffix: true,
  });

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);

    const newLiked = !likedByMe;
    setLikedByMe(newLiked);
    setLikesCount((c: number) => (newLiked ? c + 1 : c - 1));

    try {
      const response = await fetch("/api/posts/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });

      if (!response.ok) throw new Error("Failed");
    } catch {
      setLikedByMe(!newLiked);
      setLikesCount((c: number) => (newLiked ? c - 1 : c + 1));
    } finally {
      setLikeLoading(false);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim() || commentLoading) return;
    setCommentLoading(true);

    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) return;

      const response = await fetch("/api/posts/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: post.id,
          content: commentText.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments([
          ...comments,
          {
            ...data.comment,
            author: {
              id: authUser.id,
              name: authUser.user_metadata?.name ?? "You",
              avatarUrl: authUser.user_metadata?.avatar_url ?? null,
              role: authUser.user_metadata?.role ?? "ATHLETE",
            },
          },
        ]);
        setCommentText("");
      }
    } catch {
      // silent
    } finally {
      setCommentLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.author.name ?? "User"}`,
        text: post.content,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleDelete = async () => {
    if (deleteLoading) return;
    setDeleteLoading(true);

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onDelete?.(post.id);
      }
    } catch {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <div className="flex items-start gap-3">
        <Link href={`/profile/${post.author.id}`}>
          <Avatar
            src={post.author.avatarUrl ?? undefined}
            alt={post.author.name ?? "User"}
            size="md"
            fallback={post.author.name ?? "U"}
          />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/profile/${post.author.id}`}
              className="text-sm font-semibold text-foreground hover:underline"
            >
              {post.author.name ?? "Unnamed User"}
            </Link>
            {post.author.role === "SCOUT" && (
              <BadgeCheck className="h-4 w-4 text-primary fill-primary" />
            )}
            <Badge variant="secondary" size="sm">
              {roleLabel}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
            {post.author.sport && <span>{post.author.sport}</span>}
            {post.author.sport && post.author.team && <span>&middot;</span>}
            {post.author.team && <span>{post.author.team}</span>}
            <span>&middot;</span>
            <span>{timeAgo}</span>
          </div>
        </div>

        {isOwnPost && (
          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-accent/50 transition-colors"
            title="Delete post"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-3">
        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>
      </div>

      {post.imageUrl && (
        <div className="mt-3 rounded-lg overflow-hidden border border-border">
          <img
            src={post.imageUrl}
            alt="Post image"
            className="w-full h-auto object-cover max-h-[500px]"
          />
        </div>
      )}

      <div className="flex items-center gap-1 mt-4 pt-3 border-t border-border">
        <button
          onClick={handleLike}
          disabled={likeLoading}
          className={cn(
            "flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg",
            likedByMe
              ? "text-red-400 bg-red-500/10"
              : "text-muted-foreground hover:text-red-400 hover:bg-accent/50"
          )}
        >
          <Heart
            className={cn("h-4 w-4 transition-all", likedByMe && "fill-red-400")}
          />
          <span>{likesCount}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className={cn(
            "flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg",
            showComments
              ? "text-primary bg-primary/10"
              : "text-muted-foreground hover:text-primary hover:bg-accent/50"
          )}
        >
          <MessageCircle className="h-4 w-4" />
          <span>{comments.length || post.commentsCount}</span>
          {showComments ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-purple-400 hover:bg-accent/50 transition-colors px-3 py-1.5 rounded-lg"
        >
          <Share2 className="h-4 w-4" />
          <span>{post.sharesCount}</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-3 pt-3 border-t border-border space-y-3">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-2">
                <Avatar
                  src={comment.author.avatarUrl ?? undefined}
                  alt={comment.author.name ?? "User"}
                  size="sm"
                  fallback={comment.author.name ?? "U"}
                />
                <div className="flex-1 bg-secondary rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {comment.author.name ?? "User"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNowStrict(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{comment.content}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No comments yet. Be the first to comment.
            </p>
          )}

          <div className="flex items-start gap-2">
            <Avatar src={undefined} alt="You" size="sm" fallback="Y" />
            <div className="flex-1 flex gap-2">
              <Textarea
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleComment();
                  }
                }}
                className="flex-1"
                inputClassName="min-h-[36px] py-1.5 text-xs"
              />
              <Button
                size="icon"
                onClick={handleComment}
                disabled={!commentText.trim() || commentLoading}
                loading={commentLoading}
                className="h-9 w-9 shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
