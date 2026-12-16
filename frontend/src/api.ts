import axios from 'axios';
import { Workout, WorkoutCreate, DailySteps, DailyStepsCreate, Stats } from './types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
});

export const workoutApi = {
  getAll: () => api.get<Workout[]>('/workouts'),
  getById: (id: number) => api.get<Workout>(`/workouts/${id}`),
  create: (data: WorkoutCreate) => api.post<Workout>('/workouts', data),
  update: (id: number, data: WorkoutCreate) => api.put<Workout>(`/workouts/${id}`, data),
  delete: (id: number) => api.delete(`/workouts/${id}`),
};

export const stepsApi = {
  getAll: () => api.get<DailySteps[]>('/steps'),
  getById: (id: number) => api.get<DailySteps>(`/steps/${id}`),
  create: (data: DailyStepsCreate) => api.post<DailySteps>('/steps', data),
  update: (id: number, data: DailyStepsCreate) => api.put<DailySteps>(`/steps/${id}`, data),
  delete: (id: number) => api.delete(`/steps/${id}`),
};

export const statsApi = {
  get: () => api.get<Stats>('/stats'),
};
