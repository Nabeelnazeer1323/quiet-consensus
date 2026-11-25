/** Persona-scoped calibration pacing + results. Backend: swap for RPCs; keep signatures. */
import { CALIBRATION_INITIAL_COUNTER, type CalibrationState } from "@/domain/calibration";
import { personaKey, readJSON, writeJSON } from "@/platform/storage";

const key = (pid: string) => personaKey(pid, "calibration");
const promptKey = (pid: string) => personaKey(pid, "baselinePrompt");

export type BaselinePromptStatus = "pending" | "done" | "skipped";

export const calibrationService = {
  async load(profileId: string): Promise<CalibrationState> {
    return readJSON<CalibrationState>(key(profileId), { cardsSinceLastCalibration: CALIBRATION_INITIAL_COUNTER, results: {} });
  },
  async save(profileId: string, state: CalibrationState): Promise<void> {
    writeJSON(key(profileId), state);
  },
  async getBaselinePromptStatus(profileId: string): Promise<BaselinePromptStatus> {
    return readJSON<BaselinePromptStatus>(promptKey(profileId), "pending");
  },
  async setBaselinePromptStatus(profileId: string, status: BaselinePromptStatus): Promise<void> {
    writeJSON(promptKey(profileId), status);
  },
};
