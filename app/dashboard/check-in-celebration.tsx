"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { createSupabaseBrowserClient } from "@/app/lib/supabase/client";

type CelebrationStatus = "kept" | "broke";

type Celebration = {
  status: CelebrationStatus;
  id: number;
};

const keptMessages = [
  "Yes! Promise kept.",
  "Streak protected.",
  "You showed up for you.",
  "Proud of this moment.",
];

const brokeMessages = [
  "It happens. Reset and try again.",
  "No shame—just a new start.",
  "Today was hard. Tomorrow’s yours.",
  "Take a breath. You’re still in this.",
];

const confettiColors = ["#34d399", "#22c55e", "#10b981", "#facc15", "#fb923c"];

function randomMessage(status: CelebrationStatus) {
  const list = status === "kept" ? keptMessages : brokeMessages;
  return list[Math.floor(Math.random() * list.length)];
}

function ConfettiBurst() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, index) => ({
        id: index,
        x: Math.random() * 240 - 120,
        y: Math.random() * -180 - 60,
        rotate: Math.random() * 180,
        color: confettiColors[index % confettiColors.length],
        delay: Math.random() * 0.2,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          initial={{ opacity: 0, x: 0, y: 0, rotate: 0, scale: 0.6 }}
          animate={{
            opacity: 1,
            x: piece.x,
            y: piece.y,
            rotate: piece.rotate,
            scale: 1,
          }}
          exit={{ opacity: 0, y: piece.y - 30 }}
          transition={{ duration: 0.8, delay: piece.delay }}
          className="absolute h-2 w-2 rounded-sm"
          style={{ backgroundColor: piece.color }}
        />
      ))}
    </div>
  );
}

export function CheckInCelebration({ userId }: { userId: string }) {
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("check-ins")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "check_ins",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const status = (payload.new as { status?: CelebrationStatus })?.status;
          if (status === "kept" || status === "broke") {
            setCelebration({ status, id: Date.now() });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    if (!celebration) return;
    const timeout = setTimeout(() => setCelebration(null), 2600);
    return () => clearTimeout(timeout);
  }, [celebration]);

  return (
    <AnimatePresence>
      {celebration ? (
        <motion.div
          key={celebration.id}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={
              celebration.status === "broke"
                ? { x: -6 }
                : { scale: 0.9, opacity: 0 }
            }
            animate={
              celebration.status === "broke"
                ? { x: [0, -6, 6, -4, 4, 0] }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.5 }}
            className={`relative mx-6 w-full max-w-sm rounded-3xl px-6 py-5 text-center shadow-xl ring-1 ${
              celebration.status === "kept"
                ? "bg-emerald-600 text-white ring-emerald-400"
                : "bg-rose-50 text-rose-700 ring-rose-200"
            }`}
          >
            <p className="text-sm uppercase tracking-wide opacity-80">
              {celebration.status === "kept" ? "Promise kept" : "Promise broke"}
            </p>
            <p className="mt-2 text-lg font-semibold">
              {randomMessage(celebration.status)}
            </p>
            {celebration.status === "kept" ? <ConfettiBurst /> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
