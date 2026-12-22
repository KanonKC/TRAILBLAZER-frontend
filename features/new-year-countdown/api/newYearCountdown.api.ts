import { apiClient } from "@/lib/api-client";
import { buildEventUrl } from "@/lib/event-url";
import { NewYearCountdownConfig } from "../types";

const PATH = "/api/v1/new-year-countdown";

export const createNewYearCountdown = async (): Promise<NewYearCountdownConfig> => {
    const response = await apiClient.post<NewYearCountdownConfig>(PATH);
    return response.data;
};

export const updateNewYearCountdown = async (
    data: Pick<NewYearCountdownConfig, "style" | "finished_message">,
): Promise<NewYearCountdownConfig> => {
    const response = await apiClient.put<NewYearCountdownConfig>(PATH, data);
    return response.data;
};

/** Deletes through this widget's own endpoint, which also blanks overlays that are open in OBS. */
export const deleteNewYearCountdown = async (): Promise<void> => {
    await apiClient.delete(PATH);
};

export const getNewYearCountdownEventUrl = (userId: string, key?: string) =>
    buildEventUrl("/api/v1/events/new-year-countdown", userId, key);
