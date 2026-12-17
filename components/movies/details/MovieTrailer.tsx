"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type MovieTrailerProps = {
  videos: {
    results: {
      key: string;
      site: string;
      type: string;
      name: string;
    }[];
  };
};

export default function MovieTrailer({ videos }: MovieTrailerProps) {
  const trailer = videos.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer",
  );

  if (!trailer) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger className="mt-8 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="6 3 20 12 6 21 6 3" />
        </svg>
        Watch trailer
      </DialogTrigger>

      <DialogContent className="w-full max-w-4xl border border-border bg-background p-2 text-foreground sm:max-w-4xl">
        <DialogTitle className="sr-only">
          {trailer.name || "Movie Trailer"}
        </DialogTitle>

        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
            title={trailer.name || "Movie Trailer"}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
