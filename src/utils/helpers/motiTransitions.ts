import type { MotiTransitionProp } from "moti";

// moti's `MotiTransition<Animate>` type intersects a flat transition config
// with a per-animated-property transition map, which TS can't reconcile for
// a plain `{ type: "timing", duration }` literal the way it clearly can at
// runtime — moti passes this straight through to reanimated's
// withTiming/withSpring, which only reads these exact fields. Cast once
// here instead of silencing the type error at every call site.
export function timingTransition(duration: number): MotiTransitionProp {
  return { type: "timing", duration } as MotiTransitionProp;
}

export function springTransition(damping: number, mass: number): MotiTransitionProp {
  return { type: "spring", damping, mass } as MotiTransitionProp;
}
