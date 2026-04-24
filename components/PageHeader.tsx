type Props = {
  title: string;
  description: string;
  season: number | null;
};

export default function PageHeader({ title, description, season }: Props) {
  return (
    <div className="mb-6">
      <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {season && (
          <span className="text-sm text-amber-400 font-medium">{season}</span>
        )}
      </div>
      <p className="mt-1 text-sm text-zinc-400">{description}</p>
    </div>
  );
}
