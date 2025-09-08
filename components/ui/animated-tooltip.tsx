"use client";

import React, { useState } from "react";
import {
  motion,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "motion/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserData } from "@/lib/contexts/admin-context";

export const AnimatedTooltip = ({
                                  items,
                                }: {
  items: UserData[];
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<string | null>(null);
  const springConfig = { stiffness: 100, damping: 5 };
  const x = useMotionValue(0); // going to set this value on mouse move
  // rotate the tooltip
  const rotate = useSpring(
      useTransform(x, [-100, 100], [-45, 45]),
      springConfig,
  );
  // translate the tooltip
  const translateX = useSpring(
      useTransform(x, [-100, 100], [-50, 50]),
      springConfig,
  );
  const handleMouseMove = (event: any) => {
    const halfWidth = event.target.offsetWidth / 2;
    x.set(event.nativeEvent.offsetX - halfWidth); // set the x value, which is then used in transform and rotate
  };

  // Determine which rendering mode to use based on item count
  const renderMode = () => {
    if (items.length <= 3) return "normal";
    if (items.length <= 4) return "edgeScaled";
    return "graduated";  // New mode for 6+ items with graduated scaling
  };

  const mode = renderMode();

  // Get the size class for an avatar based on its index and the current mode
  const getAvatarSizeClass = (index: number) => {
    if (mode === "normal") {
      return "h-14 w-14"; // All normal size
    }

    if (mode === "edgeScaled") {
      // First and last are smaller
      if (index === 0 || index === items.length - 1) {
        return "h-10 w-10";
      }
      return "h-14 w-14"; // Others are normal size
    }

    // Graduated mode - size decreases gradually from center to edges
    if (mode === "graduated") {
      const middle = Math.floor(items.length / 2);
      const distanceFromMiddle = Math.abs(index - middle);

      // Calculate size based on distance from middle
      // For example, with 7 items: small-smaller-medium-large-medium-smaller-small
      switch (distanceFromMiddle) {
        case 0:
          return "h-14 w-14"; // Center item - largest
        case 1:
          return "h-12 w-12"; // Next to center - slightly smaller
        case 2:
          return "h-10 w-10"; // Medium distance
        case 3:
          return "h-8 w-8"; // Further from center
        default:
          return "h-6 w-6"; // Edge items - smallest
      }
    }

    return "h-12 w-12"; // Default fallback
  };

  // Get z-index to create layering effect
  const getZIndex = (index: number) => {
    if (mode === "graduated") {
      const middle = Math.floor(items.length / 2);
      const distanceFromMiddle = Math.abs(index - middle);
      return 50 - distanceFromMiddle * 10; // Higher z-index for middle items
    }

    if (mode === "edgeScaled") {
      if (index === 0 || index === items.length - 1) return 10;
      return 20;
    }

    return 20; // Default z-index
  };

  // Get margin for spacing
  const getMarginClass = (index: number) => {
    const middle = Math.floor(items.length / 2);
    if (mode === "graduated") return index>middle?"-ml-5":index==middle?"-ml-0":"-mr-5"; // Tighter grouping for graduated mode
    if (mode === "edgeScaled") return index>middle?"-ml-4":index==middle?"-ml-0":"-mr-4";
    return index>middle?"-ml-3":index==middle?"-ml-0":"-mr-3"; // Normal margin for other modes
  };

  // Whether to enable animation and hover effects
  const enableEffects = true; // Enable effects for all modes

  return (
      <div className="flex items-center justify-center">
        {items.map((item, index) => (
            <div
                className={`group relative ${getMarginClass(index)} hover:scale-105 transition-all duration-200 cursor-pointer`}
                key={item._id}
                onMouseEnter={() => enableEffects && setHoveredIndex(item._id)}
                onMouseLeave={() => enableEffects && setHoveredIndex(null)}
                style={{
                  zIndex: hoveredIndex == item._id ? 999 : getZIndex(index),
                  transition: "all 0.2s ease-in-out"
                }}
            >
              <AnimatePresence mode="popLayout">
                {hoveredIndex === item._id && enableEffects && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.6 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          transition: {
                            type: "spring",
                            stiffness: 260,
                            damping: 10,
                          },
                        }}
                        exit={{ opacity: 0, y: 20, scale: 0.6 }}
                        style={{
                          translateX: translateX,
                          rotate: rotate,
                          whiteSpace: "nowrap",
                        }}
                        className="absolute -top-16 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center justify-center rounded-md bg-black px-4 py-2 text-xs shadow-xl"
                    >
                      <div className="absolute inset-x-10 -bottom-px z-30 h-px w-[20%] bg-gradient-to-r from-transparent via-white to-transparent" />
                      <div className="absolute -bottom-px left-10 z-30 h-px w-[40%] bg-gradient-to-r from-transparent via-gray-500 to-transparent" />
                      <div className="relative z-30 text-base font-bold text-white">
                        {item.fullName}
                      </div>
                      <div className="text-xs text-white">{item.email}</div>
                    </motion.div>
                )}
              </AnimatePresence>

              <Avatar
                  className={`${getAvatarSizeClass(index)} transition-all duration-200`}
                  onMouseMove={enableEffects ? handleMouseMove : undefined}
              >
                <AvatarFallback className="border-2">
                  {item.fullName.substring(0, 2).toUpperCase() || "NA"}
                </AvatarFallback>
              </Avatar>
            </div>
        ))}
      </div>
  );
};