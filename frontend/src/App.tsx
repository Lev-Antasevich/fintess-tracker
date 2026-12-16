import { useState, useEffect } from 'react';
import { workoutApi, stepsApi, statsApi } from './api';
import { Workout, DailySteps, Stats, WorkoutCreate, DailyStepsCreate } from './types';
import './App.css';

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

function App() {
  const [activeTab, setActiveTab] = useState<'workouts' | 'steps' | 'stats'>('workouts');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [steps, setSteps] = useState<DailySteps[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [showWorkoutForm, setShowWorkoutForm] = useState(false);
  const [showStepsForm, setShowStepsForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [workoutsRes, stepsRes, statsRes] = await Promise.all([
        workoutApi.getAll(),
        stepsApi.getAll(),
        statsApi.get(),
      ]);
      setWorkouts(workoutsRes.data);
      setSteps(stepsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddWorkout = async (data: WorkoutCreate) => {
    try {
      await workoutApi.create(data);
      setShowWorkoutForm(false);
      fetchData();
    } catch (error) {
      console.error('Error adding workout:', error);
      alert('Ошибка при добавлении тренировки');
    }
  };

  const handleDeleteWorkout = async (id: number) => {
    try {
      await workoutApi.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting workout:', error);
    }
  };

  const handleAddSteps = async (data: DailyStepsCreate) => {
    try {
      await stepsApi.create(data);
      setShowStepsForm(false);
      fetchData();
    } catch (error) {
      console.error('Error adding steps:', error);
      alert('Ошибка при добавлении шагов');
    }
  };

  const handleDeleteSteps = async (id: number) => {
    try {
      await stepsApi.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting steps:', error);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Fitness Tracker</h1>
          <p>Отслеживайте свою активность</p>
        </div>
      </header>

      <nav className="nav">
        <button className={activeTab === 'workouts' ? 'active' : ''} onClick={() => setActiveTab('workouts')}>
          <span className="nav-icon">⚡</span>
          Тренировки
        </button>
        <button className={activeTab === 'steps' ? 'active' : ''} onClick={() => setActiveTab('steps')}>
          <span className="nav-icon">👟</span>
          Шаги
        </button>
        <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>
          <span className="nav-icon">📊</span>
          Статистика
        </button>
      </nav>

      <main className="main">
        {activeTab === 'workouts' && (
          <div className="section">
            <div className="section-header">
              <h2>Тренировки</h2>
              <button className="btn-primary" onClick={() => setShowWorkoutForm(true)}>
                <span>+</span> Добавить
              </button>
            </div>
            {showWorkoutForm && <WorkoutForm onSubmit={handleAddWorkout} onCancel={() => setShowWorkoutForm(false)} />}
            <div className="list">
              {workouts.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">🏋️</span>
                  <p>Нет тренировок</p>
                  <small>Добавьте первую тренировку</small>
                </div>
              ) : (
                workouts.map((workout) => (
                  <WorkoutCard key={workout.id} workout={workout} onDelete={() => handleDeleteWorkout(workout.id)} />
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'steps' && (
          <div className="section">
            <div className="section-header">
              <h2>Шаги</h2>
              <button className="btn-primary" onClick={() => setShowStepsForm(true)}>
                <span>+</span> Добавить
              </button>
            </div>
            {showStepsForm && <StepsForm onSubmit={handleAddSteps} onCancel={() => setShowStepsForm(false)} />}
            <div className="list">
              {steps.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">👟</span>
                  <p>Нет записей о шагах</p>
                  <small>Добавьте первую запись</small>
                </div>
              ) : (
                steps.map((step) => (
                  <StepsCard key={step.id} steps={step} onDelete={() => handleDeleteSteps(step.id)} />
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="section">
            <h2>Статистика</h2>
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : stats ? (
              <div className="stats-grid">
                <StatCard label="Всего тренировок" value={stats.total_workouts} icon="⚡" color="blue" />
                <StatCard label="Калорий сожжено" value={stats.total_calories_burned} icon="🔥" color="orange" />
                <StatCard label="Всего шагов" value={stats.total_steps.toLocaleString()} icon="👟" color="green" />
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon">📊</span>
                <p>Нет данных для статистики</p>
                <small>Добавьте тренировки или шаги</small>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function WorkoutForm({ onSubmit, onCancel }: { onSubmit: (data: WorkoutCreate) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('cardio');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      type,
      duration_minutes: parseInt(duration),
      calories_burned: parseInt(calories),
      date,
      notes: notes || undefined,
    });
    setName('');
    setType('cardio');
    setDuration('');
    setCalories('');
    setNotes('');
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Название тренировки</label>
        <input type="text" placeholder="Например: Бег" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Тип</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="cardio">Кардио</option>
          <option value="strength">Силовая</option>
          <option value="flexibility">Растяжка</option>
          <option value="other">Другое</option>
        </select>
      </div>
      <div className="form-group">
        <label>Длительность (мин)</label>
        <input type="number" placeholder="30" value={duration} onChange={(e) => setDuration(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Калории</label>
        <input type="number" placeholder="200" value={calories} onChange={(e) => setCalories(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Дата</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Заметки (опционально)</label>
        <input type="text" placeholder="Как прошло?" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="form-actions">
        <button type="submit" className="btn-primary">Сохранить</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  );
}

function StepsForm({ onSubmit, onCancel }: { onSubmit: (data: DailyStepsCreate) => void; onCancel: () => void }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [stepsCount, setStepsCount] = useState('');
  const [calories, setCalories] = useState('');
  const [distance, setDistance] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      date,
      steps_count: parseInt(stepsCount),
      calories_burned: calories ? parseInt(calories) : undefined,
      distance_km: distance ? parseFloat(distance) : undefined,
    });
    setStepsCount('');
    setCalories('');
    setDistance('');
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Дата</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Количество шагов</label>
        <input type="number" placeholder="10000" value={stepsCount} onChange={(e) => setStepsCount(e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Калории (опционально)</label>
        <input type="number" placeholder="400" value={calories} onChange={(e) => setCalories(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Дистанция км (опционально)</label>
        <input type="number" step="0.01" placeholder="7.5" value={distance} onChange={(e) => setDistance(e.target.value)} />
      </div>
      <div className="form-actions">
        <button type="submit" className="btn-primary">Сохранить</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  );
}

function WorkoutCard({ workout, onDelete }: { workout: Workout; onDelete: () => void }) {
  const typeLabels: Record<string, string> = {
    cardio: 'Кардио',
    strength: 'Силовая',
    flexibility: 'Растяжка',
    other: 'Другое'
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3>{workout.name}</h3>
        <span className={`badge badge-${workout.type}`}>{typeLabels[workout.type] || workout.type}</span>
      </div>
      <div className="card-body">
        <div className="card-row">
          <span className="card-label">Время</span>
          <span className="card-value">{workout.duration_minutes} мин</span>
        </div>
        <div className="card-row">
          <span className="card-label">Калории</span>
          <span className="card-value">{workout.calories_burned} ккал</span>
        </div>
        <div className="card-row">
          <span className="card-label">Дата</span>
          <span className="card-value">{formatDate(workout.date)}</span>
        </div>
        {workout.notes && (
          <div className="card-row card-notes">
            <span className="card-label">Заметки</span>
            <span className="card-value">{workout.notes}</span>
          </div>
        )}
      </div>
      <button className="btn-delete" onClick={onDelete}>Удалить</button>
    </div>
  );
}

function StepsCard({ steps, onDelete }: { steps: DailySteps; onDelete: () => void }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{formatDate(steps.date)}</h3>
      </div>
      <div className="card-body">
        <div className="card-row">
          <span className="card-label">Шаги</span>
          <span className="card-value">{steps.steps_count.toLocaleString()}</span>
        </div>
        {steps.calories_burned && (
          <div className="card-row">
            <span className="card-label">Калории</span>
            <span className="card-value">{steps.calories_burned} ккал</span>
          </div>
        )}
        {steps.distance_km && (
          <div className="card-row">
            <span className="card-label">Дистанция</span>
            <span className="card-value">{steps.distance_km} км</span>
          </div>
        )}
      </div>
      <button className="btn-delete" onClick={onDelete}>Удалить</button>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: string; color: string }) {
  return (
    <div className={`stat-card stat-card-${color}`}>
      <span className="stat-icon">{icon}</span>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export default App;
