import api from "@/lib/api";
import type { Goal } from "@/types";

export const fetchGoals = async (): Promise<Goal[]> => {
  const response = await api.get("/goals");
  return response.data;
};

export const createGoal = async (data: any) => {
  const response = await api.post("/goals", data);
  return response.data;
};

export const contributeToGoal = async (id: string, amount: number) => {
  const response = await api.put(`/goals/${id}`, { amount });
  return response.data;
};

export const deleteGoal = async (id: string) => {
  const response = await api.delete(`/goals/${id}`);
  return response.data;
};
