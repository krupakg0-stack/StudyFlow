/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { SessionModal } from './components/SessionModal';
import { Sidebar, StudyFlowLogo } from './components/Sidebar';
import { SubjectModal } from './components/SubjectModal';
import { TaskModal } from './components/TaskModal';
import { ToastContainer } from './components/ToastContainer';
import { useStudyStore } from './hooks/useStudyStore';
import {
  NavSection,
  StudySession,
  StudyTask,
  Subject,
  SubjectAccent,
  TaskPriority,
  TaskStatus,
  ToastMessage,
} from './types/study';
import { DashboardView } from './views/DashboardView';
import { ProgressView } from './views/ProgressView';
import { ScheduleView } from './views/ScheduleView';
import { SubjectsView } from './views/SubjectsView';
import { TasksView } from './views/TasksView';

type ConfirmState =
  | { type: 'subject'; subject: Subject }
  | { type: 'task'; task: StudyTask }
  | { type: 'session'; session: StudySession }
  | { type: 'clear-all' }
  | { type: 'restore-sample' }
  | null;

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  subjects: 'My Subjects',
  tasks: 'My Tasks',
  schedule: 'Study Schedule',
  progress: 'Progress',
};

export default function App() {
  const {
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
  } = useStudyStore();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal states
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskDefaultSubjectId, setTaskDefaultSubjectId] = useState<string | undefined>(
    undefined
  );

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  const pushToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Subject Handlers
  const openCreateSubject = () => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  };

  const openEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (data: {
    name: string;
    description: string;
    accent: SubjectAccent;
  }) => {
    if (editingSubject) {
      updateSubject(editingSubject.id, data);
      pushToast(`Updated subject "${data.name}".`);
    } else {
      addSubject(data);
      pushToast(`Added subject "${data.name}".`);
    }
    setSubjectModalOpen(false);
    setEditingSubject(null);
  };

  // Task Handlers
  const openCreateTask = (defaultSubId?: string) => {
    setEditingTask(null);
    setTaskDefaultSubjectId(defaultSubId);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: StudyTask) => {
    setEditingTask(task);
    setTaskDefaultSubjectId(undefined);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (data: {
    title: string;
    description: string;
    subjectId: string;
    dueDate: string;
    priority: TaskPriority;
    status: TaskStatus;
  }) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      pushToast(`Updated task "${data.title}".`);
    } else {
      addTask(data);
      pushToast(`Added task "${data.title}".`);
    }
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleToggleTaskComplete = (taskId: string) => {
    const nextStatus = toggleTaskCompleted(taskId);
    if (nextStatus === 'Completed') {
      pushToast('Task marked as completed.');
    } else if (nextStatus) {
      pushToast('Task moved back to pending.', 'info');
    }
  };

  const handleChangeTaskStatus = (taskId: string, status: TaskStatus) => {
    updateTask(taskId, { status });
    pushToast(`Task status updated to ${status}.`);
  };

  // Session Handlers
  const openCreateSession = () => {
    setEditingSession(null);
    setSessionModalOpen(true);
  };

  const openEditSession = (session: StudySession) => {
    setEditingSession(session);
    setSessionModalOpen(true);
  };

  const handleSaveSession = (data: {
    subjectId: string;
    topic: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => {
    if (editingSession) {
      updateSession(editingSession.id, data);
      pushToast(`Updated study session "${data.topic}".`);
    } else {
      addSession(data);
      pushToast(`Scheduled session "${data.topic}".`);
    }
    setSessionModalOpen(false);
    setEditingSession(null);
  };

  // Confirmation Executor
  const handleConfirmAction = () => {
    if (!confirmState) return;

    if (confirmState.type === 'subject') {
      deleteSubject(confirmState.subject.id);
      pushToast(`Deleted subject "${confirmState.subject.name}".`);
    } else if (confirmState.type === 'task') {
      deleteTask(confirmState.task.id);
      pushToast(`Deleted task "${confirmState.task.title}".`);
    } else if (confirmState.type === 'session') {
      deleteSession(confirmState.session.id);
      pushToast(`Removed study session "${confirmState.session.topic}".`);
    } else if (confirmState.type === 'clear-all') {
      clearAllData();
      pushToast('Cleared all subjects, tasks, and study sessions.', 'info');
    } else if (confirmState.type === 'restore-sample') {
      restoreSampleData();
      pushToast('Loaded sample college study data.');
    }

    setConfirmState(null);
  };

  const hasAnyData =
    subjects.length > 0 || tasks.length > 0 || sessions.length > 0;

  const handleRequestRestoreSample = () => {
    if (hasAnyData) {
      setConfirmState({ type: 'restore-sample' });
    } else {
      restoreSampleData();
      pushToast('Loaded sample college study data.');
    }
  };

  const getConfirmProps = () => {
    if (!confirmState) return null;
    switch (confirmState.type) {
      case 'subject': {
        const linkedTasks = tasks.filter(
          (t) => t.subjectId === confirmState.subject.id
        ).length;
        const linkedSessions = sessions.filter(
          (s) => s.subjectId === confirmState.subject.id
        ).length;
        const extra =
          linkedTasks > 0 || linkedSessions > 0
            ? ` This will also delete ${linkedTasks} associated ${
                linkedTasks === 1 ? 'task' : 'tasks'
              } and ${linkedSessions} scheduled ${
                linkedSessions === 1 ? 'session' : 'sessions'
              }.`
            : '';
        return {
          title: 'Delete Subject',
          description: `Are you sure you want to delete "${confirmState.subject.name}"?${extra} This action cannot be undone.`,
          confirmLabel: 'Delete Subject',
          variant: 'danger' as const,
        };
      }
      case 'task':
        return {
          title: 'Delete Task',
          description: `Are you sure you want to delete "${confirmState.task.title}"? This action cannot be undone.`,
          confirmLabel: 'Delete Task',
          variant: 'danger' as const,
        };
      case 'session':
        return {
          title: 'Delete Study Session',
          description: `Are you sure you want to delete the session "${confirmState.session.topic}"?`,
          confirmLabel: 'Delete Session',
          variant: 'danger' as const,
        };
      case 'clear-all':
        return {
          title: 'Clear All StudyFlow Data',
          description:
            'This will remove all subjects, tasks, and study sessions from your browser storage so you can start completely fresh.',
          confirmLabel: 'Clear All Data',
          variant: 'danger' as const,
        };
      case 'restore-sample':
        return {
          title: 'Load Sample Data',
          description:
            'Loading sample data will replace your current subjects, tasks, and study sessions with the starter dataset.',
          confirmLabel: 'Load Sample Data',
          variant: 'primary' as const,
        };
    }
  };

  const confirmDialogProps = getConfirmProps();

  return (
    <div className="min-h-screen flex bg-[#F6F7FB] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        hasAnyData={hasAnyData}
        onRequestClearData={() => setConfirmState({ type: 'clear-all' })}
        onRequestRestoreSample={handleRequestRestoreSample}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: 1-line title/brand zone + primary action */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="lg:hidden">
              <StudyFlowLogo />
            </div>

            <h1 className="hidden lg:block text-base font-semibold text-[#0F172A] font-display whitespace-nowrap truncate">
              {SECTION_LABELS[activeSection]}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => openCreateTask()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B4FE9] text-white text-xs sm:text-sm font-semibold hover:bg-[#4B3FD6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Task</span>
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              subjects={subjects}
              tasks={tasks}
              sessions={sessions}
              onOpenNewTask={() => openCreateTask()}
              onOpenNewSession={openCreateSession}
              onEditTask={openEditTask}
              onToggleTaskComplete={handleToggleTaskComplete}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              sessions={sessions}
              onAddSubject={openCreateSubject}
              onEditSubject={openEditSubject}
              onDeleteSubject={(subject) =>
                setConfirmState({ type: 'subject', subject })
              }
              onAddTaskForSubject={(subjectId) => openCreateTask(subjectId)}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              onAddTask={() => openCreateTask()}
              onEditTask={openEditTask}
              onDeleteTask={(task) => setConfirmState({ type: 'task', task })}
              onToggleTaskComplete={handleToggleTaskComplete}
              onChangeTaskStatus={handleChangeTaskStatus}
            />
          )}

          {activeSection === 'schedule' && (
            <ScheduleView
              sessions={sessions}
              subjects={subjects}
              onAddSession={openCreateSession}
              onEditSession={openEditSession}
              onDeleteSession={(session) =>
                setConfirmState({ type: 'session', session })
              }
            />
          )}

          {activeSection === 'progress' && (
            <ProgressView
              subjects={subjects}
              tasks={tasks}
              sessions={sessions}
              onAddTask={() => openCreateTask()}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SubjectModal
        isOpen={subjectModalOpen}
        editingSubject={editingSubject}
        existingNames={subjects.map((s) => s.name)}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
      />

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        subjects={subjects}
        defaultSubjectId={taskDefaultSubjectId}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onCreateSubjectShortcut={openCreateSubject}
      />

      <SessionModal
        isOpen={sessionModalOpen}
        editingSession={editingSession}
        subjects={subjects}
        onClose={() => {
          setSessionModalOpen(false);
          setEditingSession(null);
        }}
        onSave={handleSaveSession}
        onCreateSubjectShortcut={openCreateSubject}
      />

      <ConfirmModal
        isOpen={confirmDialogProps !== null}
        title={confirmDialogProps?.title ?? ''}
        description={confirmDialogProps?.description ?? ''}
        confirmLabel={confirmDialogProps?.confirmLabel}
        variant={confirmDialogProps?.variant}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
