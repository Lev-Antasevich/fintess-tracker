export interface Workout {
  id: number;
  name: string;
  type: string;
  duration_minutes: number;
  calories_burned: number;
  date: string;
  notes?: string;
}

export interface WorkoutCreate {
  name: string;
  type: string;
  duration_minutes: number;
  calories_burned: number;
  date: string;
  notes?: string;
}

export interface DailySteps {
  id: number;
  date: string;
  steps_count: number;
  calories_burned?: number;
  distance_km?: number;
}

export interface DailyStepsCreate {
  date: string;
  steps_count: number;
  calories_burned?: number;
  distance_km?: number;
}

export interface Stats {
  total_workouts: number;
  total_calories_burned: number;
  total_steps: number;
  avg_steps_per_day: number;
}
