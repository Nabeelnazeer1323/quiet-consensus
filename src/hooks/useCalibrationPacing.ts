import { useCallback, useEffect, useRef, useState } from "react";
import { applyAnsweredCard, type CalibrationGuess, type CalibrationState } from "@/domain/calibration";
import { calibrationService } from "@/services/calibrationService";
import type { Question } from "@/types/domain";

export function useCalibrationPacing(profileId: string) {
  const [state, setState] = useState<CalibrationState | null>(null);
  const ref = useRef<CalibrationState | null>(null);

  useEffect(() => {
    void calibrationService.load(profileId).then((s) => {
      ref.current = s;
      setState(s);
    });
  }, [profileId]);

  const commit = useCallback(
    (s: CalibrationState) => {
      ref.current = s;
      setState(s);
      void calibrationService.save(profileId, s);
    },
    [profileId],
  );

  /** Call once when a Focus card is answered. Returns true if this card should calibrate. */
  const onAnswered = useCallback(
    (q: Question, optionId?: string): boolean => {
      const cur = ref.current;
      if (!cur) return false;
      const { calibrate, next } = applyAnsweredCard(cur, q, optionId);
      commit(next);
      return calibrate;
    },
    [commit],
  );

  const record = useCallback(
    (questionId: string, guess: CalibrationGuess | null, actualPct: number) => {
      const cur = ref.current;
      if (!cur) return;
      commit({ ...cur, results: { ...cur.results, [questionId]: { guess, actualPct } } });
    },
    [commit],
  );

  return { ready: state !== null, results: state?.results ?? {}, onAnswered, record };
}
