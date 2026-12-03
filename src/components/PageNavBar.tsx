import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';

interface PageNavBarProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: string;
  onGoBack?: () => void;
  onGoHome?: () => void;
  rightActions?: React.ReactNode;
}

export const PageNavBar: React.FC<PageNavBarProps> = ({
  title,
  subtitle,
  icon,
  badge,
  onGoBack,
  onGoHome,
  rightActions,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {onGoBack && (
          <button
            onClick={onGoBack}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
            title="Geri Dön"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Geri</span>
          </button>
        )}
        {onGoHome && (
          <button
            onClick={onGoHome}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
            title="Ana Sayfaya Dön"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Ana Sayfa</span>
          </button>
        )}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          {icon && <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 shrink-0">{icon}</div>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight break-words">{title}</h2>
              {badge && (
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full whitespace-nowrap">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5 break-words">{subtitle}</p>}
          </div>
        </div>
      </div>
      {rightActions && (
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end sm:justify-start">
          {rightActions}
        </div>
      )}
    </div>
  );
};

export default PageNavBar;
