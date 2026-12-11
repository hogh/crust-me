import type { AppData } from "../types";
import { fetchData, resetSampleData as apiReset, saveData as apiSave } from "./api";

export async function loadData(): Promise<AppData> {
  return fetchData();
}

export async function saveData(data: AppData): Promise<AppData> {
  return apiSave(data);
}

export async function resetToSeed(): Promise<AppData> {
  return apiReset();
}
