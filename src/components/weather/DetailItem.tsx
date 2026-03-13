import type { DetailItemPropsType } from '@/src/types/component-types';

export function DetailItem({ icon, label, value }: DetailItemPropsType) {
  return (
    <div className="flex items-center gap-2.5 p-3 sm:p-3.5 bg-card group transition-colors hover:bg-accent/50">
      <div className="text-muted-foreground/60 group-hover:text-muted-foreground transition-colors">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70 leading-none mb-1">
          {label}
        </p>
        <p className="text-xs sm:text-sm font-medium text-foreground truncate leading-none">
          {value}
        </p>
      </div>
    </div>
  );
}
