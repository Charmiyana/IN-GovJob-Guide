/**
 * CustomCursor — Premium smooth cursor follower
 *
 * A subtle dot that tracks the mouse with a spring delay.
 * Scales up when hovering over clickable elements.
 *
 * Usage:
 *   import CustomCursor from './components/CustomCursor';
 *   // Place once in your App layout:
 *   <CustomCursor />
 *
 * Dependencies: framer-motion
 */

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const CURSOR_SIZE = 10;
const CURSOR_SIZE_HOVER = 40;

// Clickable element selectors that trigger the scale-up effect
const CLICKABLE_SELECTORS = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "[role='button']",
  "[onclick]",
  ".cursor-pointer",
  "[data-clickable]",
];

const CLICKABLE_QUERY = CLICKABLE_SELECTORS.join(", ");

export default function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Raw mouse position (updates instantly)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smoothed position with spring physics
  const springX = useSpring(mouseX, { stiffness: 150, damping: 15 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 15 });

  useEffect(() => {
    // Track mouse movement
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    // Detect hover over clickable elements
    const handleMouseOver = (e) => {
      if (e.target.closest(CLICKABLE_QUERY)) {
        setIsHovering(true);
      }
    };

    const handleMouseOut = (e) => {
      if (e.target.closest(CLICKABLE_QUERY)) {
        setIsHovering(false);
      }
    };

    // Hide cursor when it leaves the window
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mouseout", handleMouseOut, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    document.documentElement.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      document.documentElement.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [mouseX, mouseY, isVisible]);

  // Don't render on touch devices
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
    return null;
  }

  const size = isHovering ? CURSOR_SIZE_HOVER : CURSOR_SIZE;

  return (
    <>
      {/* Inject global style to hide default cursor */}
      <style>{`
        *, *::before, *::after {
          cursor: none !important;
        }
      `}</style>

      {/* Cursor dot */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
          zIndex: 99999,
          mixBlendMode: "difference",
        }}
        animate={{
          width: size,
          height: size,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{
          width: { type: "spring", stiffness: 300, damping: 20 },
          height: { type: "spring", stiffness: 300, damping: 20 },
          opacity: { duration: 0.15 },
        }}
        className="rounded-full"
      >
        {/* Inner dot — charcoal #333333 */}
        <motion.div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "9999px",
            backgroundColor: isHovering ? "rgba(51, 51, 51, 0.12)" : "#333333",
            border: isHovering ? "1.5px solid #333333" : "none",
          }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>

      {/* Trailing ring (subtle outer glow) */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
          zIndex: 99998,
        }}
        animate={{
          width: isHovering ? 48 : 24,
          height: isHovering ? 48 : 24,
          opacity: isVisible ? (isHovering ? 0 : 0.15) : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 100,
          damping: 18,
        }}
        className="rounded-full border border-[#333333]"
      />
    </>
  );
}
