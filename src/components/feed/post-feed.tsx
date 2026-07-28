"use client";

import * as React from "react";
import type { PostWithAuthor } from "@/types";
import { PostCard } from "./post-card";
import { MessageSquare } from "lucide-react";

interface PostFeedProps {
  posts: PostWithAuthor[];
  currentUserId: string;
}

export function PostFeed({ posts, currentUserId }: PostFeedProps) {
  const [localPosts, setLocalPosts] = React.useState<PostWithAuthor[]>(posts);

  React.useEffect(() => {
    setLocalPosts(posts);
  }, [posts]);

  const handleDelete = (postId: string) => {
    setLocalPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  if (localPosts.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 bg-secondary rounded-full flex items-center justify-center">
          <MessageSquare className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1">No posts yet</h3>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          Be the first to share something with the Athletica community.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {localPosts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
