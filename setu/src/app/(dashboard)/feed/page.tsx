import { Button } from "@/components/ui/button";

export default function FeedPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
            S
          </div>
          <input
            type="text"
            placeholder="Share an update with your network..."
            className="flex-1 rounded-lg border bg-muted/50 px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:bg-background"
          />
        </div>
        <div className="mt-4 flex items-center gap-2 border-t pt-4">
          <Button variant="ghost" size="sm">
            Photo
          </Button>
          <Button variant="ghost" size="sm">
            Video
          </Button>
          <Button variant="ghost" size="sm">
            Article
          </Button>
          <Button variant="ghost" size="sm">
            Achievement
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-semibold text-sm">
                {String.fromCharCode(64 + i)}
              </div>
              <div>
                <p className="text-sm font-medium">Sports Professional {i}</p>
                <p className="text-xs text-muted-foreground">
                  {i === 1 ? "Coach" : i === 2 ? "Athlete" : "Scout"} · {i}h
                  ago
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Excited to share my latest training insights with the Setu
              community! Looking forward to connecting with fellow sports
              professionals.
            </p>
            <div className="mt-4 flex items-center gap-4 border-t pt-4 text-sm text-muted-foreground">
              <button className="hover:text-primary">Like</button>
              <button className="hover:text-primary">Comment</button>
              <button className="hover:text-primary">Share</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
