import React from 'react';
import { cn } from '@/lib/utils';

export interface HubTabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number | string;
}

/**
 * Unified Level-2 Section Switcher (Clean Bottom-Underline Text Tabs, zero capsule)
 * Designed to sit flush on a full-width hairline Row-1 divider (`border-b border-border/60`).
 */
export function HubModeTabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: readonly HubTabOption<NoInfer<T>>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-6 overflow-x-auto overflow-y-hidden', className)}>
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'relative shrink-0 pb-2.5 pt-1 text-[13.5px] transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:transition-colors',
              active
                ? 'text-foreground font-semibold after:bg-foreground'
                : 'text-muted-foreground hover:text-foreground font-medium after:bg-transparent'
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  'ml-1.5 font-mono text-[11px]',
                  active ? 'opacity-75' : 'opacity-50'
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Unified Level-3 Category / Filter Strip (Whisper-light non-capsule soft text tabs)
 * Clearly subordinate to Level-2 underline tabs; zero solid black pills or capsules.
 */
export function HubFilterPills<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: readonly HubTabOption<NoInfer<T>>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-1 overflow-x-auto overflow-y-hidden',
        className
      )}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'shrink-0 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer',
              active
                ? 'bg-muted text-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/45 font-medium'
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className={cn('ml-1 font-mono text-[11px]', active ? 'opacity-75' : 'opacity-50')}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
