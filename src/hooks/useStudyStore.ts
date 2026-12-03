import { useCallback, useEffect, useState } from 'react';
import { createSampleData } from '../data/sampleData';
import { StudySession, StudyTask, Subject, TaskStatus } from '../types/study';

const STORAGE_KEYS = {
  subjects: 'studyflow_subjects_v1',
  tasks: 'studyflow_tasks_v1',
  sessions: 'studyflow_sessions_v1',
  initialized: 'studyflow_initialized_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface InitialState {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
}

function loadInitialState(): InitialState {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.initialized) === 'true';

  if (!isInitialized) {
    const sample = createSampleData();
    localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(sample.subjects));
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(sample.tasks));
    localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sample.sessions));
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    return sample;
  }

  return {
    subjects: readStorage<Subject[]>(STORAGE_KEYS.subjects, []),
    tasks: readStorage<StudyTask[]>(STORAGE_KEYS.tasks, []),
    sessions: readStorage<StudySession[]>(STORAGE_KEYS.sessions, []),
  };
}

export function useStudyStore() {
  const [initial] = useState<InitialState>(() => loadInitialState());
  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects);
  const [tasks, setTasks] = useState<StudyTask[]>(initial.tasks);
  const [sessions, setSessions] = useState<StudySession[]>(initial.sessions);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [subjects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [sessions]);

  const addSubject = useCallback(
    (input: Omit<Subject, 'id' | 'createdAt'>): Subject => {
      const created: Subject = {
        ...input,
        id: generateId('sub'),
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateSubject = useCallback(
    (id: string, updates: Partial<Omit<Subject, 'id' | 'createdAt'>>) => {
      setSubjects((prev) =>
        prev.map((sub) => (sub.id === id ? { ...sub, ...updates } : sub))
      );
    },
    []
  );

  const deleteSubject = useCallback((id: string) => {
    setSubjects((prev) => prev.filter((sub) => sub.id !== id));
    setTasks((prev) => prev.filter((task) => task.subjectId !== id));
    setSessions((prev) => prev.filter((session) => session.subjectId !== id));
  }, []);

  const addTask = useCallback(
    (input: Omit<StudyTask, 'id' | 'createdAt' | 'updatedAt'>): StudyTask => {
      const now = new Date().toISOString();
      const created: StudyTask = {
        ...input,
        id: generateId('task'),
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<StudyTask, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, ...updates, updatedAt: now } : task
        )
      );
    },
    []
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const toggleTaskCompleted = useCallback((id: string): TaskStatus | null => {
    let nextStatus: TaskStatus | null = null;
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
        return { ...task, status: nextStatus, updatedAt: now };
      })
    );
    return nextStatus;
  }, []);

  const addSession = useCallback(
    (input: Omit<StudySession, 'id' | 'createdAt'>): StudySession => {
      const created: StudySession = {
        ...input,
        id: generateId('sess'),
        createdAt: new Date().toISOString(),
      };
      setSessions((prev) => [...prev, created]);
      return created;
    },
    []
  );

  const updateSession = useCallback(
    (id: string, updates: Partial<Omit<StudySession, 'id' | 'createdAt'>>) => {
      setSessions((prev) =>
        prev.map((sess) => (sess.id === id ? { ...sess, ...updates } : sess))
      );
    },
    []
  );

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((sess) => sess.id !== id));
  }, []);

  const clearAllData = useCallback(() => {
    setSubjects([]);
    setTasks([]);
    setSessions([]);
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  }, []);

  const restoreSampleData = useCallback(() => {
    const sample = createSampleData();
    setSubjects(sample.subjects);
    setTasks(sample.tasks);
    setSessions(sample.sessions);
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  }, []);

  return {
    subjects,
    tasks,
    sessions,
    addSubject,
    updateSubject,
    deleteSubject,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    addSession,
    updateSession,
    deleteSession,
    clearAllData,
    restoreSampleData,
  };
}
