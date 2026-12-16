from pydantic import BaseModel
from datetime import date
from typing import Optional


class WorkoutBase(BaseModel):
    name: str
    type: str
    duration_minutes: int
    calories_burned: int
    date: date
    notes: Optional[str] = None


class WorkoutCreate(WorkoutBase):
    pass


class Workout(WorkoutBase):
    id: int

    class Config:
        from_attributes = True


class DailyStepsBase(BaseModel):
    date: date
    steps_count: int
    calories_burned: Optional[int] = None
    distance_km: Optional[float] = None


class DailyStepsCreate(DailyStepsBase):
    pass


class DailySteps(DailyStepsBase):
    id: int

    class Config:
        from_attributes = True


class StatsResponse(BaseModel):
    total_workouts: int
    total_calories_burned: int
    total_steps: int
    avg_steps_per_day: float
