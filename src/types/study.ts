export type NavSection = 'dashboard' | 'subjects' | 'tasks' | 'schedule' | 'progress';

export type SubjectAccent = 'indigo' | 'sky' | 'violet' | 'teal' | 'amber' | 'rose';

export interface Subject {
  id: string;
  name: string;
  description: string;
  accent: SubjectAccent;
  createdAt: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  topic: string;
  date: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}
