import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SlideContainerProps {
  children: ReactNode;
  className?: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
}

export function SlideContainer({ children, className, title, subtitle, icon }: SlideContainerProps) {
  return (
    <div className={cn(
      "min-h-screen w-full flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden",
      className
    )}>
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_70%)] pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-3 animate-fade-in">
          {icon && (
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-full bg-primary/10 border border-primary/20 shadow-glow">
                {icon}
              </div>
            </div>
          )}
          <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            {title}
          </h1>
          {subtitle && (
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Main content */}
        <div className="mt-8">
          {children}
        </div>
      </div>
    </div>
  );
}
