/**
 * FluidCard — Premium hover wrapper for Job Cards
 *
 * Wraps any card content with smooth, professional hover transitions:
 *   - Subtle lift (translateY: -4px)
 *   - Elegant drop-shadow (shadow-lg)
 *   - No 3D tilts or bouncy effects
 *
 * Usage:
 *   import FluidCard from './components/FluidCard';
 *
 *   <FluidCard onClick={() => handleClick(job.id)}>
 *     <h3>{job.name}</h3>
 *     <p>{job.department}</p>
 *   </FluidCard>
 *
 *   // With custom className:
 *   <FluidCard className="bg-white p-6 rounded-lg border">
 *     ...content
 *   </FluidCard>
 *
 * Dependencies: framer-motion, tailwindcss
 */

import { motion } from "framer-motion";

// Default spring config — snappy, no bounce
const SPRING_CONFIG = {
  type: "tween",
  duration: 0.2,
  ease: [0.25, 0.1, 0.25, 1], // Smooth cubic-bezier (CSS "ease" equivalent)
};

export default function FluidCard({
  children,
  className = "",
  onClick,
  as = "div",
  disabled = false,
  ...props
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      className={[
        // Base card styles
        "relative rounded-lg border border-gray-200 bg-white",
        "transition-colors duration-200",
        // Cursor
        onClick && !disabled ? "cursor-pointer" : "",
        // Custom classes (override defaults)
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      // --- Hover interaction ---
      whileHover={
        disabled
          ? undefined
          : {
              y: -4,
              boxShadow:
                "0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -4px rgba(0, 0, 0, 0.05)",
            }
      }
      // --- Tap feedback (subtle press) ---
      whileTap={
        onClick && !disabled
          ? {
              y: -1,
              boxShadow:
                "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03)",
            }
          : undefined
      }
      // --- Rest state ---
      initial={{
        y: 0,
        boxShadow:
          "0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.04)",
      }}
      // --- Transition: snappy, no bounce ---
      transition={SPRING_CONFIG}
      // --- Click handler ---
      onClick={disabled ? undefined : onClick}
      // --- Accessibility ---
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick && !disabled
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      aria-disabled={disabled || undefined}
      data-clickable={onClick ? "true" : undefined}
      {...props}
    >
      {children}

      {/* Hover border highlight — purely visual */}
      <motion.div
        className="absolute inset-0 rounded-lg border-2 border-transparent pointer-events-none"
        variants={{
          rest: { borderColor: "rgba(37, 99, 235, 0)" },
          hover: { borderColor: "rgba(37, 99, 235, 0.15)" },
        }}
        initial="rest"
        whileHover="hover"
        transition={{ duration: 0.2 }}
        aria-hidden="true"
      />
    </Component>
  );
}

/**
 * FluidCardGrid — Optional grid wrapper for consistent card layouts
 *
 * Usage:
 *   <FluidCardGrid>
 *     <FluidCard>...</FluidCard>
 *     <FluidCard>...</FluidCard>
 *   </FluidCardGrid>
 */
export function FluidCardGrid({ children, className = "", columns = 3 }) {
  const colsClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  }[columns] || "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid ${colsClass} gap-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Example: JobCard using FluidCard
 *
 *   function JobCard({ job, onSelect }) {
 *     return (
 *       <FluidCard
 *         onClick={() => onSelect(job.id)}
 *         className="p-5"
 *       >
 *         <div className="flex items-start justify-between mb-2">
 *           <span className="text-2xl">{job.icon}</span>
 *           <span className={`text-xs font-semibold px-2 py-0.5 rounded
 *             ${job.status === 'Active'
 *               ? 'bg-green-50 text-green-700'
 *               : 'bg-amber-50 text-amber-700'
 *             }`}>
 *             {job.status}
 *           </span>
 *         </div>
 *
 *         <h3 className="font-bold text-gray-900 mb-0.5">{job.name}</h3>
 *         <p className="text-sm text-gray-500 mb-3">{job.full}</p>
 *
 *         <div className="flex flex-wrap gap-1.5 mb-3">
 *           <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
 *             🎓 {job.qual.join(', ').toUpperCase()}
 *           </span>
 *           <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
 *             📅 {job.ageMin}–{job.ageMax} yrs
 *           </span>
 *         </div>
 *
 *         <p className="text-sm font-semibold text-blue-600">{job.salary}</p>
 *
 *         <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
 *           <span className="text-xs text-gray-400">{job.month}</span>
 *           <button
 *             className="text-gray-400 hover:text-blue-600 transition-colors"
 *             onClick={(e) => { e.stopPropagation(); toggleBookmark(job.id); }}
 *           >
 *             {isBookmarked(job.id) ? '★' : '☆'}
 *           </button>
 *         </div>
 *       </FluidCard>
 *     );
 *   }
 */
