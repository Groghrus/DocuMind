interface EmptyStateProps {
  icon: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
      <div className="mb-3 opacity-50">{icon}</div>
      {title && <p className="text-sm font-medium text-foreground mb-1">{title}</p>}
      {description && <p className="text-sm max-w-xs">{description}</p>}
    </div>
  );
}
