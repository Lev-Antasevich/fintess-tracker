from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import date, timedelta
from typing import List

from app.database import engine, get_db, Base
from app import models, schemas

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Fitness Tracker API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check
@app.get("/health")
def health_check():
    return {"status": "ok"}


# Workout endpoints
@app.get("/api/workouts", response_model=List[schemas.Workout])
def get_workouts(db: Session = Depends(get_db)):
    workouts = db.query(models.Workout).order_by(models.Workout.date.desc()).all()
    return workouts


@app.get("/api/workouts/{workout_id}", response_model=schemas.Workout)
def get_workout(workout_id: int, db: Session = Depends(get_db)):
    workout = db.query(models.Workout).filter(models.Workout.id == workout_id).first()
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    return workout


@app.post("/api/workouts", response_model=schemas.Workout)
def create_workout(workout: schemas.WorkoutCreate, db: Session = Depends(get_db)):
    db_workout = models.Workout(**workout.model_dump())
    db.add(db_workout)
    db.commit()
    db.refresh(db_workout)
    return db_workout


@app.put("/api/workouts/{workout_id}", response_model=schemas.Workout)
def update_workout(workout_id: int, workout: schemas.WorkoutCreate, db: Session = Depends(get_db)):
    db_workout = db.query(models.Workout).filter(models.Workout.id == workout_id).first()
    if not db_workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    for key, value in workout.model_dump().items():
        setattr(db_workout, key, value)
    
    db.commit()
    db.refresh(db_workout)
    return db_workout


@app.delete("/api/workouts/{workout_id}")
def delete_workout(workout_id: int, db: Session = Depends(get_db)):
    db_workout = db.query(models.Workout).filter(models.Workout.id == workout_id).first()
    if not db_workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    db.delete(db_workout)
    db.commit()
    return {"message": "Workout deleted"}


# Daily Steps endpoints
@app.get("/api/steps", response_model=List[schemas.DailySteps])
def get_steps(db: Session = Depends(get_db)):
    steps = db.query(models.DailySteps).order_by(models.DailySteps.date.desc()).all()
    return steps


@app.get("/api/steps/{steps_id}", response_model=schemas.DailySteps)
def get_steps_entry(steps_id: int, db: Session = Depends(get_db)):
    steps = db.query(models.DailySteps).filter(models.DailySteps.id == steps_id).first()
    if not steps:
        raise HTTPException(status_code=404, detail="Steps entry not found")
    return steps


@app.post("/api/steps", response_model=schemas.DailySteps)
def create_steps(steps: schemas.DailyStepsCreate, db: Session = Depends(get_db)):
    # Check if entry for this date already exists
    existing = db.query(models.DailySteps).filter(models.DailySteps.date == steps.date).first()
    if existing:
        raise HTTPException(status_code=400, detail="Steps entry for this date already exists")
    
    db_steps = models.DailySteps(**steps.model_dump())
    db.add(db_steps)
    db.commit()
    db.refresh(db_steps)
    return db_steps


@app.put("/api/steps/{steps_id}", response_model=schemas.DailySteps)
def update_steps(steps_id: int, steps: schemas.DailyStepsCreate, db: Session = Depends(get_db)):
    db_steps = db.query(models.DailySteps).filter(models.DailySteps.id == steps_id).first()
    if not db_steps:
        raise HTTPException(status_code=404, detail="Steps entry not found")
    
    for key, value in steps.model_dump().items():
        setattr(db_steps, key, value)
    
    db.commit()
    db.refresh(db_steps)
    return db_steps


@app.delete("/api/steps/{steps_id}")
def delete_steps(steps_id: int, db: Session = Depends(get_db)):
    db_steps = db.query(models.DailySteps).filter(models.DailySteps.id == steps_id).first()
    if not db_steps:
        raise HTTPException(status_code=404, detail="Steps entry not found")
    
    db.delete(db_steps)
    db.commit()
    return {"message": "Steps entry deleted"}


# Statistics endpoint
@app.get("/api/stats", response_model=schemas.StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    total_workouts = db.query(models.Workout).count()
    total_calories = db.query(models.Workout).count()
    
    # Sum calories from workouts
    workout_calories = db.query(models.Workout).all()
    total_workout_calories = sum(w.calories_burned for w in workout_calories)
    
    # Steps stats
    steps_entries = db.query(models.DailySteps).all()
    total_steps = sum(s.steps_count for s in steps_entries)
    avg_steps = total_steps / len(steps_entries) if steps_entries else 0
    
    return schemas.StatsResponse(
        total_workouts=total_workouts,
        total_calories_burned=total_workout_calories,
        total_steps=total_steps,
        avg_steps_per_day=round(avg_steps, 2)
    )
