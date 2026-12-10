"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  type ElementType,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { SPRING_LAYOUT } from "@/components/ui/animated-sidebar-utils/ease";
import { cn } from "@/lib/utils";

export interface SharedLayoutBgProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children?: ReactNode;
  inset?: number;
  pillClassName?: string;
  pillContainerClassName?: string;
}

interface PillRect {
  top: number;
  height: number;
}

export const SharedLayoutBg = forwardRef<HTMLElement, SharedLayoutBgProps>(
  function SharedLayoutBg(
    {
      as: Component = "div",
      children,
      className,
      inset = 0,
      pillClassName,
      pillContainerClassName,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    forwardedRef,
  ) {
    const containerRef = useRef<HTMLElement | null>(null);
    const [pillRect, setPillRect] = useState<PillRect | null>(null);
    const reduce = useReducedMotion() ?? false;

    const setRefs = useCallback(
      (node: HTMLElement | null) => {
        containerRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const handlePointerMove = useCallback(
      (event: React.PointerEvent<HTMLElement>) => {
        onPointerMove?.(event);
        const container = containerRef.current;
        if (!container) return;

        const target = event.target as HTMLElement | null;
        const item = target?.closest<HTMLElement>(
          "[data-slot='sidebar-menu-item']",
        );
        if (!item || !container.contains(item)) return;

        setPillRect({
          top: item.offsetTop,
          height: item.offsetHeight,
        });
      },
      [onPointerMove],
    );

    const handlePointerLeave = useCallback(
      (event: React.PointerEvent<HTMLElement>) => {
        onPointerLeave?.(event);
        setPillRect(null);
      },
      [onPointerLeave],
    );

    return (
      <Component
        {...props}
        ref={setRefs}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn("relative", className)}
      >
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            opacity: pillRect ? 1 : 0,
            y: pillRect ? pillRect.top : 0,
            height: pillRect ? pillRect.height : undefined,
          }}
          transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
          style={{
            left: inset,
            right: inset,
          }}
          className={cn(
            "pointer-events-none absolute inset-y-0",
            pillContainerClassName,
          )}
        >
          <div className={cn("size-full", pillClassName)} />
        </motion.div>
        {children}
      </Component>
    );
  },
);
