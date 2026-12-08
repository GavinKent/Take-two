"use client";

import { useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  hours: number | null; // estimated hours, optional
  done: boolean;
};

const STORAGE_KEY = "take-two-tasks";

function formatHours(h: number) {
  const rounded = Math.round(h * 100) / 100;
  return `${rounded} ${rounded === 1 ? "hr" : "hrs"}`;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [hours, setHours] = useState("");

  // Load saved tasks from the browser when the page opens
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved));
    } catch {
      // ignore corrupted data
    }
    setLoaded(true);
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const parsed = parseFloat(hours);
    setTasks([
      ...tasks,
      {
        id: crypto.randomUUID(),
        title: trimmed,
        hours: Number.isFinite(parsed) && parsed > 0 ? parsed : null,
        done: false,
      },
    ]);
    setTitle("");
    setHours("");
  }

  function toggle(id: string) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function remove(id: string) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  function updateHours(id: string, value: string) {
    const parsed = parseFloat(value);
    setTasks(
      tasks.map((t) =>
        t.id === id
          ? { ...t, hours: Number.isFinite(parsed) && parsed > 0 ? parsed : null }
          : t
      )
    );
  }

  const sum = (list: Task[]) => list.reduce((acc, t) => acc + (t.hours ?? 0), 0);
  const remaining = tasks.filter((t) => !t.done);
  const completed = tasks.filter((t) => t.done);
  const remainingHours = sum(remaining);
  const completedHours = sum(completed);
  const totalHours = remainingHours + completedHours;
  const progress = totalHours > 0 ? (completedHours / totalHours) * 100 : 0;

  return (
    <main className="container">
      <h1>To-do list</h1>
      <p className="subtitle">Add tasks and how many hours you expect each to take.</p>

      <form onSubmit={addTask} className="add-form">
        <input
          className="title-input"
          type="text"
          placeholder="What needs doing?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Task"
        />
        <input
          className="hours-input"
          type="number"
          min="0"
          step="0.25"
          placeholder="Hours"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          aria-label="Estimated hours"
        />
        <button type="submit">Add</button>
      </form>

      <section className="summary" aria-label="Summary">
        <div>
          <span className="label">Remaining</span>
          <strong>{formatHours(remainingHours)}</strong>
          <span className="small">{remaining.length} {remaining.length === 1 ? "task" : "tasks"}</span>
        </div>
        <div>
          <span className="label">Completed</span>
          <strong>{formatHours(completedHours)}</strong>
          <span className="small">{completed.length} {completed.length === 1 ? "task" : "tasks"}</span>
        </div>
        <div>
          <span className="label">Total</span>
          <strong>{formatHours(totalHours)}</strong>
          <span className="small">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
        </div>
      </section>

      {totalHours > 0 && (
        <div className="progress" aria-label={`${Math.round(progress)}% of hours completed`}>
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}

      {loaded && tasks.length === 0 && (
        <p className="empty">No tasks yet. Add your first one above.</p>
      )}

      <ul className="task-list">
        {[...remaining, ...completed].map((t) => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <label className="check">
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
              <span className="task-title">{t.title}</span>
            </label>
            <input
              className="task-hours"
              type="number"
              min="0"
              step="0.25"
              placeholder="–"
              defaultValue={t.hours ?? ""}
              onBlur={(e) => updateHours(t.id, e.target.value)}
              aria-label={`Estimated hours for ${t.title}`}
            />
            <span className="hrs-label">hrs</span>
            <button className="delete" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
