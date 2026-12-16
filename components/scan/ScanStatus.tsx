type ScanStatusProps = {
  isLoading: boolean;
};

export default function ScanStatus({ isLoading }: ScanStatusProps) {
  if (!isLoading) return null;

  return (
    <div className="flex min-h-96 items-center justify-center">
      <p className="text-sm font-medium text-muted-foreground">
        Retrieving booking...
      </p>
    </div>
  );
}
