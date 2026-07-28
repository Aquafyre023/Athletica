"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trophy, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { SPORTS } from "@/lib/constants";
import { createTournament } from "@/actions/tournament";

interface TournamentCreateClientProps {
  userId: string;
}

export function TournamentCreateClient({ userId }: TournamentCreateClientProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sport, setSport] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [registrationUrl, setRegistrationUrl] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setBannerPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeBanner = () => {
    setBannerPreview(null);
    setBannerFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDate) return;

    setIsSubmitting(true);

    let coverImageUrl: string | undefined;
    if (bannerFile) {
      const formData = new FormData();
      formData.append("file", bannerFile);
      try {
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const { url } = await uploadRes.json();
          coverImageUrl = url;
        }
      } catch {
        // Continue without cover image
      }
    }

    const result = await createTournament({
      title: title.trim(),
      description: description.trim() || undefined,
      sport: sport || undefined,
      location: location.trim() || undefined,
      startTime: new Date(startDate),
      endTime: endDate ? new Date(endDate) : undefined,
      prizePool: prizePool.trim() || undefined,
      registrationUrl: registrationUrl.trim() || undefined,
      maxParticipants: maxParticipants ? parseInt(maxParticipants) : undefined,
      coverImageUrl,
    });

    if (!result.error) {
      router.push("/tournaments");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Create Tournament</h1>
        <p className="text-sm text-gray-400 mt-1">
          Set up a new tournament for athletes to compete
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="bg-gray-900 border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Banner Image
          </h2>
          {bannerPreview ? (
            <div className="relative rounded-lg overflow-hidden">
              <img
                src={bannerPreview}
                alt="Banner preview"
                className="w-full h-48 object-cover"
              />
              <button
                type="button"
                onClick={removeBanner}
                className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-black/80 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-gray-600 transition-colors bg-gray-800/50">
              <Upload className="h-10 w-10 text-gray-500 mb-3" />
              <span className="text-sm text-gray-400">
                Click to upload banner image
              </span>
              <span className="text-xs text-gray-600 mt-1">
                PNG, JPG, WebP up to 5MB
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                className="hidden"
              />
            </label>
          )}
        </Card>

        <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">
            Tournament Details
          </h2>

          <Input
            label="Title *"
            placeholder="e.g., Summer Basketball Championship"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />

          <Textarea
            label="Description"
            placeholder="Describe your tournament..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Sport
            </label>
            <select
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="w-full h-10 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a sport</option>
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Location"
            placeholder="e.g., Madison Square Garden, NYC"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />
        </Card>

        <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">Schedule</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full h-10 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </Card>

        <Card className="bg-gray-900 border-gray-800 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">
            Additional Info
          </h2>

          <Input
            label="Prize Pool"
            placeholder="e.g., $10,000"
            value={prizePool}
            onChange={(e) => setPrizePool(e.target.value)}
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />

          <Input
            label="Registration Link"
            placeholder="https://..."
            value={registrationUrl}
            onChange={(e) => setRegistrationUrl(e.target.value)}
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />

          <Input
            label="Max Participants"
            type="number"
            placeholder="e.g., 32"
            value={maxParticipants}
            onChange={(e) => setMaxParticipants(e.target.value)}
            min="2"
            inputClassName="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
          />
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!title.trim() || !startDate || isSubmitting}
            loading={isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8"
          >
            <Trophy className="h-4 w-4 mr-2" />
            Create Tournament
          </Button>
        </div>
      </form>
    </div>
  );
}
