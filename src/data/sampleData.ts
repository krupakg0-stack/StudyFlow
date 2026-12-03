import { StudySession, StudyTask, Subject, SubjectAccent } from '../types/study';
import { addDaysToDateString, getTodayDateString } from '../utils/date';

export const SUBJECT_ACCENT_META: Record<
  SubjectAccent,
  { label: string; dot: string; bar: string; softBg: string; text: string }
> = {
  indigo: {
    label: 'Indigo',
    dot: 'bg-[#5B4FE9]',
    bar: 'bg-[#5B4FE9]',
    softBg: 'bg-[#EEF2FF]',
    text: 'text-[#4338CA]',
  },
  sky: {
    label: 'Light Blue',
    dot: 'bg-[#0284C7]',
    bar: 'bg-[#0284C7]',
    softBg: 'bg-[#E0F2FE]',
    text: 'text-[#0369A1]',
  },
  violet: {
    label: 'Lavender',
    dot: 'bg-[#7C3AED]',
    bar: 'bg-[#7C3AED]',
    softBg: 'bg-[#F3E8FF]',
    text: 'text-[#6D28D9]',
  },
  teal: {
    label: 'Teal',
    dot: 'bg-[#0D9488]',
    bar: 'bg-[#0D9488]',
    softBg: 'bg-[#CCFBF1]',
    text: 'text-[#0F766E]',
  },
  amber: {
    label: 'Amber',
    dot: 'bg-[#D97706]',
    bar: 'bg-[#D97706]',
    softBg: 'bg-[#FEF3C7]',
    text: 'text-[#B45309]',
  },
  rose: {
    label: 'Rose',
    dot: 'bg-[#E11D48]',
    bar: 'bg-[#E11D48]',
    softBg: 'bg-[#FFE4E6]',
    text: 'text-[#BE123C]',
  },
};

export function createSampleData(): {
  subjects: Subject[];
  tasks: StudyTask[];
  sessions: StudySession[];
} {
  const today = getTodayDateString();
  const nowIso = new Date().toISOString();

  const subjects: Subject[] = [
    {
      id: 'sub-dsa',
      name: 'Data Structures',
      description: 'Trees, graphs, dynamic programming, and asymptotic complexity analysis.',
      accent: 'indigo',
      createdAt: nowIso,
    },
    {
      id: 'sub-math',
      name: 'Engineering Mathematics',
      description: 'Linear algebra, eigenvalues, differential equations, and probability theory.',
      accent: 'sky',
      createdAt: nowIso,
    },
    {
      id: 'sub-python',
      name: 'Python Programming',
      description: 'Object-oriented patterns, standard library modules, and data structures in Python.',
      accent: 'violet',
      createdAt: nowIso,
    },
    {
      id: 'sub-dbms',
      name: 'Database Management Systems',
      description: 'Relational algebra, B+ tree indexing, normalization, and transaction concurrency.',
      accent: 'teal',
      createdAt: nowIso,
    },
  ];

  const tasks: StudyTask[] = [
    {
      id: 'task-1',
      title: 'Implement Dijkstra & Bellman-Ford Lab',
      description: 'Compare runtime performance on sparse and dense weighted graphs in C++ or Python.',
      subjectId: 'sub-dsa',
      dueDate: today,
      priority: 'High',
      status: 'In Progress',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-2',
      title: 'Eigenvalues & Diagonalization Problem Set 4',
      description: 'Complete exercises 1 through 12 on symmetric matrices and orthogonal diagonalization.',
      subjectId: 'sub-math',
      dueDate: addDaysToDateString(today, 1),
      priority: 'High',
      status: 'Pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-3',
      title: 'Build CLI Expense Analyzer Package',
      description: 'Write unit tests with pytest and export monthly summary tables to CSV.',
      subjectId: 'sub-python',
      dueDate: addDaysToDateString(today, 3),
      priority: 'Medium',
      status: 'In Progress',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-4',
      title: 'Normalize Library Schema to BCNF',
      description: 'Identify functional dependencies and decompose tables without lossless-join loss.',
      subjectId: 'sub-dbms',
      dueDate: addDaysToDateString(today, 4),
      priority: 'Medium',
      status: 'Pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-5',
      title: 'Binary Search Tree Traversal Notes',
      description: 'Summarize iterative preorder, inorder, and postorder traversal algorithms.',
      subjectId: 'sub-dsa',
      dueDate: addDaysToDateString(today, -1),
      priority: 'Low',
      status: 'Completed',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-6',
      title: 'SQL Joins & Subquery Practice Sheet',
      description: 'Solve 15 analytical queries using window functions and correlated subqueries.',
      subjectId: 'sub-dbms',
      dueDate: addDaysToDateString(today, -2),
      priority: 'Medium',
      status: 'Completed',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-7',
      title: 'Decorators & Generators Mini-Quiz Prep',
      description: 'Review closure scoping rules and yield-based lazy evaluation examples.',
      subjectId: 'sub-python',
      dueDate: addDaysToDateString(today, 6),
      priority: 'Low',
      status: 'Pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const sessions: StudySession[] = [
    {
      id: 'sess-1',
      subjectId: 'sub-dsa',
      topic: 'Shortest Path Graph Algorithms & Priority Queues',
      date: today,
      startTime: '16:00',
      endTime: '17:30',
      createdAt: nowIso,
    },
    {
      id: 'sess-2',
      subjectId: 'sub-math',
      topic: 'Characteristic Polynomials & Matrix Diagonalization',
      date: today,
      startTime: '19:00',
      endTime: '20:15',
      createdAt: nowIso,
    },
    {
      id: 'sess-3',
      subjectId: 'sub-python',
      topic: 'Pytest Fixtures & Mocking File Streams',
      date: addDaysToDateString(today, 1),
      startTime: '10:00',
      endTime: '11:30',
      createdAt: nowIso,
    },
    {
      id: 'sess-4',
      subjectId: 'sub-dbms',
      topic: 'Functional Dependencies & 3NF vs BCNF Proofs',
      date: addDaysToDateString(today, 2),
      startTime: '14:30',
      endTime: '16:00',
      createdAt: nowIso,
    },
  ];

  return { subjects, tasks, sessions };
}
