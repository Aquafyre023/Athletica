"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SPORTS } from "@/lib/constants";

interface CreateTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateTournamentModal({ isOpen, onClose }: CreateTournamentModalProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [startTime, setStartTime] = React.useState("");
  const [endTime, setEndTime] = React.useState("");
  const [sport, setSport] = React.useState("");
  const [maxParticipants, setMaxParticipants] = React.useState("");
  const [prizePool, setPrizePool] = React.useState("");
  const [registrationUrl, setRegistrationUrl] = React.useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !startTime) {
      setError("Title and start date are required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          location: location.trim() || null,
          startTime,
          endTime: endTime || null,
          sport: sport || null,
          maxParticipants: maxParticipants || null,
          prizePool: prizePool.trim() || null,
          registrationUrl: registrationUrl.trim() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Failed to create tournament");
        return;
      }

      setTitle("");
      setDescription("");
      setLocation("");
      setStartTime("");
      setEndTime("");
      setSport("");
      setMaxParticipants("");
      setPrizePool("");
      setRegistrationUrl("");
      onClose();
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Create Tournament</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent/50 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Tournament Title" placeholder="e.g. Regional Basketball Championship" value={title} onChange={(e) => setTitle(e.target.value)} required />

          <Textarea label="Description" placeholder="Describe your tournament..." value={description} onChange={(e) => setDescription(e.target.value)} />

          <Input label="Location" placeholder="e.g. Madison Square Garden, NY" value={location} onChange={(e) => setLocation(e.target.value)} />

          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date & Time" type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            <Input label="End Date & Time" type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Sport</label>
            <select value={sport} onChange={(e) => setSport(e.target.value)} className="flex h-10 w-full rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-transparent">
              <option value="">Select a sport</option>
              {SPORTS.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Max Participants" type="number" placeholder="e.g. 32" value={maxParticipants} onChange={(e) => setMaxParticipants(e.target.value)} />
            <Input label="Prize Pool" placeholder="e.g. ₹50,000" value={prizePool} onChange={(e) => setPrizePool(e.target.value)} />
          </div>

          <Input label="Registration URL" placeholder="https://..." value={registrationUrl} onChange={(e) => setRegistrationUrl(e.target.value)} />

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading} className="gradient-bg text-white">Create Tournament</Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
