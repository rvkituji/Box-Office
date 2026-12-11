
"use client";

type MovieFiltersProps = {
  selectedHall: string;
  onHallChange: (hall: string) => void;
};

const halls = ["All halls", "Hall A", "Hall B", "Hall C", "Hall D", "Hall E"];

export default function MovieFilters({
  selectedHall,
  onHallChange,
}: MovieFiltersProps) {
  return (
    <div className="mb-7 flex flex-wrap items-center gap-2">
      <div className="mr-2 flex size-10 shrink-0 items-center justify-center text-foreground">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16" />
          <path d="M7 12h10" />
          <path d="M10 17h4" />
        </svg>
      </div>

      {halls.map((hall) => {
        const isActive = selectedHall === hall;

        return (
          <button
            key={hall}
            type="button"
            onClick={() => onHallChange(hall)}
            className={`rounded-[18px] border px-4 py-2 text-sm font-medium transition duration-300 ease-in-out hover:scale-105 active:scale-95 ${
              isActive
                ? "border-[#171717] bg-[#171717] text-white dark:border-[#E5E5E5] dark:bg-[#E5E5E5] dark:text-[#171717]"
                : "border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            {hall}
          </button>
        );
      })}
    </div>
  );
}
