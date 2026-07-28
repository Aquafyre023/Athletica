"use client";

import * as React from "react";
import { Image as ImageIcon, Award, X, Loader2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type PostType = "TEXT" | "IMAGE" | "ACHIEVEMENT";

interface CreatePostProps {
  user: {
    name: string | null;
    avatarUrl: string | null;
  };
  onPostCreated?: () => void;
}

export function CreatePost({ user, onPostCreated }: CreatePostProps) {
  const supabase = createClient();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [content, setContent] = React.useState("");
  const [postType, setPostType] = React.useState<PostType>("TEXT");
  const [posting, setPosting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePost = async () => {
    if (!content.trim() && !imagePreview) return;

    setPosting(true);
    setError(null);

    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        setError("You must be logged in to post");
        return;
      }

      let imageUrl: string | undefined;

      if (imageFile) {
        const ext = imageFile.name.split(".").pop() ?? "jpg";
        const path = `${authUser.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(path, imageFile);

        if (uploadError) {
          setError("Failed to upload image");
          return;
        }

        const { data: urlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const effectiveType: PostType = imageUrl ? "IMAGE" : postType;

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          imageUrl,
          type: effectiveType,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Failed to create post");
        return;
      }

      setContent("");
      setPostType("TEXT");
      removeImage();
      setIsExpanded(false);
      onPostCreated?.();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      {!isExpanded ? (
        <div className="flex items-start gap-3">
          <Avatar
            src={user.avatarUrl ?? undefined}
            alt={user.name ?? "User"}
            size="md"
            fallback={user.name ?? "U"}
          />
          <button
            onClick={() => setIsExpanded(true)}
            className="flex-1 text-left px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm text-muted-foreground hover:border-muted-foreground hover:text-foreground transition-colors"
          >
            What&apos;s happening in sports?
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Avatar
              src={user.avatarUrl ?? undefined}
              alt={user.name ?? "User"}
              size="md"
              fallback={user.name ?? "U"}
            />
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{user.name ?? "You"}</p>
            </div>
            <button
              onClick={() => {
                setIsExpanded(false);
                setContent("");
                removeImage();
                setError(null);
                setPostType("TEXT");
              }}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Textarea
            placeholder="What's happening in sports?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="border-0 focus:ring-0 resize-none min-h-[100px]"
            inputClassName="border-0 focus:ring-0 p-0 text-base bg-transparent shadow-none placeholder:text-muted-foreground"
          />

          {imagePreview && (
            <div className="relative rounded-lg overflow-hidden border border-border">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full max-h-[300px] object-cover"
              />
              <button
                onClick={removeImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 text-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-lg text-muted-foreground hover:text-green-400 hover:bg-accent/50 transition-colors"
                title="Add image"
              >
                <ImageIcon className="h-5 w-5" />
              </button>
              <button
                onClick={() => setPostType("ACHIEVEMENT")}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  postType === "ACHIEVEMENT"
                    ? "text-yellow-400 bg-yellow-500/10"
                    : "text-muted-foreground hover:text-yellow-400 hover:bg-accent/50"
                )}
                title="Achievement"
              >
                <Award className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{content.length}/2000</span>
              <Button
                onClick={handlePost}
                disabled={(!content.trim() && !imagePreview) || posting}
                loading={posting}
                className="gradient-bg text-white font-semibold"
              >
                {posting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : null}
                Post
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
