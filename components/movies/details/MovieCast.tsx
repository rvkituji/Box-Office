
type MovieCastProps = {
  cast: {
    id: number;
    name: string;
  }[];
};

export default function MovieCast({ cast }: MovieCastProps) {
  return (
    <div className="mt-6 text-sm text-white/70">
      <span className="font-semibold text-white">Starring </span>

      {cast.slice(0, 5).map((actor, index) => (
        <span key={actor.id}>
          {actor.name}
          {index !== Math.min(cast.length, 5) - 1 && " · "}
        </span>
      ))}
    </div>
  );
}
