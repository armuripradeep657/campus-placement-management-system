import React from "react";
import { 
  LucideIcon, 
  Sparkles, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  FileText,
  Lightbulb
} from "lucide-react";

export interface GettingStartedStep {
  stepNumber?: number;
  title: string;
  description: string;
  badge?: string;
}

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  id?: string;
}

export interface EmptyStatePlaceholderProps {
  id?: string;
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
  primaryAction?: EmptyStateAction;
  secondaryActions?: EmptyStateAction[];
  steps?: GettingStartedStep[];
  tip?: string;
  filterDetails?: {
    filterName?: string;
    searchTerm?: string;
    onReset?: () => void;
  };
  variant?: "card" | "dashed" | "minimal" | "full";
  accentColor?: "indigo" | "emerald" | "amber" | "rose" | "blue" | "slate";
  className?: string;
}

export const EmptyStatePlaceholder: React.FC<EmptyStatePlaceholderProps> = ({
  id = "empty_state_placeholder",
  icon: Icon,
  title,
  description,
  badge,
  primaryAction,
  secondaryActions = [],
  steps,
  tip,
  filterDetails,
  variant = "card",
  accentColor = "indigo",
  className = ""
}) => {
  const colorStyles = {
    indigo: {
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-150 ring-4 ring-indigo-50/50",
      badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow",
      stepNum: "bg-indigo-100 text-indigo-750",
      tipBorder: "border-indigo-100 bg-indigo-50/30 text-indigo-900"
    },
    emerald: {
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-150 ring-4 ring-emerald-50/50",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      primaryBtn: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow",
      stepNum: "bg-emerald-100 text-emerald-750",
      tipBorder: "border-emerald-100 bg-emerald-50/30 text-emerald-900"
    },
    amber: {
      iconBg: "bg-amber-50 text-amber-600 border-amber-150 ring-4 ring-amber-50/50",
      badge: "bg-amber-50 text-amber-750 border-amber-200",
      primaryBtn: "bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow",
      stepNum: "bg-amber-100 text-amber-800",
      tipBorder: "border-amber-100 bg-amber-50/30 text-amber-900"
    },
    rose: {
      iconBg: "bg-rose-50 text-rose-600 border-rose-150 ring-4 ring-rose-50/50",
      badge: "bg-rose-50 text-rose-700 border-rose-200",
      primaryBtn: "bg-rose-600 hover:bg-rose-700 text-white shadow-sm hover:shadow",
      stepNum: "bg-rose-100 text-rose-750",
      tipBorder: "border-rose-100 bg-rose-50/30 text-rose-900"
    },
    blue: {
      iconBg: "bg-blue-50 text-blue-600 border-blue-150 ring-4 ring-blue-50/50",
      badge: "bg-blue-50 text-blue-700 border-blue-200",
      primaryBtn: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow",
      stepNum: "bg-blue-100 text-blue-750",
      tipBorder: "border-blue-100 bg-blue-50/30 text-blue-900"
    },
    slate: {
      iconBg: "bg-slate-100 text-slate-600 border-slate-200 ring-4 ring-slate-100/50",
      badge: "bg-slate-100 text-slate-700 border-slate-200",
      primaryBtn: "bg-slate-900 hover:bg-slate-800 text-white shadow-sm hover:shadow",
      stepNum: "bg-slate-200 text-slate-800",
      tipBorder: "border-slate-200 bg-slate-50 text-slate-800"
    }
  };

  const scheme = colorStyles[accentColor];

  const getContainerClass = () => {
    switch (variant) {
      case "dashed":
        return "border-2 border-dashed border-slate-200 bg-slate-50/40 rounded-3xl p-8 sm:p-12";
      case "minimal":
        return "bg-transparent p-6 sm:p-8";
      case "full":
        return "bg-white border border-slate-100 shadow-sm rounded-3xl p-8 sm:p-12";
      case "card":
      default:
        return "bg-white border border-slate-150/80 shadow-sm rounded-3xl p-8 sm:p-10";
    }
  };

  return (
    <div id={id} className={`w-full flex flex-col items-center text-center mx-auto max-w-3xl animate-fade-in ${getContainerClass()} ${className}`}>
      
      {/* Icon with Layered Outer Halo */}
      <div className="relative mb-5 flex items-center justify-center">
        <div className={`p-4 rounded-2xl border ${scheme.iconBg} transition-transform duration-300 transform hover:scale-105`}>
          <Icon className="h-8 w-8 sm:h-9 sm:w-9" />
        </div>
        {badge && (
          <span className={`absolute -top-2 -right-3 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border shadow-xs ${scheme.badge}`}>
            {badge}
          </span>
        )}
      </div>

      {/* Main Header & Explanation */}
      <div className="space-y-2 max-w-lg mb-6">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Filter / Search Feedback Context pill */}
      {filterDetails && (filterDetails.filterName || filterDetails.searchTerm) && (
        <div className="mb-6 px-4 py-2 bg-slate-100/80 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
          <span className="text-slate-400 font-semibold">Active Filter:</span>
          {filterDetails.filterName && (
            <span className="font-bold bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 text-slate-800">
              "{filterDetails.filterName}"
            </span>
          )}
          {filterDetails.searchTerm && (
            <span className="font-bold bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 text-slate-800">
              Search: "{filterDetails.searchTerm}"
            </span>
          )}
          {filterDetails.onReset && (
            <button
              onClick={filterDetails.onReset}
              className="font-extrabold text-indigo-600 hover:text-indigo-800 underline ml-1 cursor-pointer transition"
            >
              Reset to view all
            </button>
          )}
        </div>
      )}

      {/* Call to Actions (Primary & Secondary Group) */}
      {(primaryAction || secondaryActions.length > 0) && (
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          {primaryAction && (
            <button
              id={primaryAction.id || "empty_state_primary_cta"}
              onClick={primaryAction.onClick}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${scheme.primaryBtn}`}
            >
              {primaryAction.icon && <primaryAction.icon className="h-4 w-4 shrink-0" />}
              <span>{primaryAction.label}</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}

          {secondaryActions.map((sec, idx) => {
            const SecIcon = sec.icon;
            let btnClass = "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200";
            if (sec.variant === "outline") {
              btnClass = "bg-white hover:bg-slate-50 text-slate-700 border border-slate-250";
            } else if (sec.variant === "ghost") {
              btnClass = "bg-transparent hover:bg-slate-100 text-slate-600";
            }
            return (
              <button
                key={idx}
                id={sec.id || `empty_state_sec_cta_${idx}`}
                onClick={sec.onClick}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${btnClass}`}
              >
                {SecIcon && <SecIcon className="h-4 w-4 shrink-0" />}
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Step-by-Step Guidance Box (How to get started) */}
      {steps && steps.length > 0 && (
        <div className="w-full mt-2 pt-6 border-t border-slate-100 text-left">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Recommended Getting Started Workflow</span>
            </h4>
            <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {steps.length} Steps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {steps.map((step, idx) => (
              <div 
                key={idx}
                className="bg-slate-50/80 hover:bg-slate-50 border border-slate-150/70 hover:border-slate-200 p-3.5 rounded-2xl transition-all duration-150 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${scheme.stepNum}`}>
                      {step.stepNumber || idx + 1}
                    </span>
                    {step.badge && (
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        {step.badge}
                      </span>
                    )}
                  </div>
                  <h5 className="text-xs font-bold text-slate-800 leading-snug">
                    {step.title}
                  </h5>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pro Tip Callout Banner */}
      {tip && (
        <div className={`w-full mt-4 p-3 rounded-xl border flex items-start space-x-2.5 text-left text-xs ${scheme.tipBorder}`}>
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
          <div className="flex-1 text-[11px] leading-relaxed">
            <span className="font-bold">Pro Tip: </span>
            {tip}
          </div>
        </div>
      )}

    </div>
  );
};
