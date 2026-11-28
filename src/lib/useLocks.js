import { useMemo } from "react";
import { useStore } from "./store.js";
import { useAuth } from "./auth.js";
import { lockState } from "./unlock.js";

// Lock rules for the current learner (teachers can open everything).
export function useLocks() {
  const st = useStore();
  const auth = useAuth();
  const teacher = auth.profile?.role === "teacher";
  return useMemo(() => ({ st, ...lockState(st, teacher) }), [st, teacher]);
}
