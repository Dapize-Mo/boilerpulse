// User types
export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Date;
}

// Course types
export interface Course {
  id: string;
  userId: string;
  name: string;
  code: string; // e.g., "CS 180"
  color: string; // Hex color for UI display
  instructor?: string;
  brightspaceLink?: string;
  syllabusLink?: string;
  credits?: number;
  semester: string; // e.g., "Fall 2024"
  createdAt: Date;
  updatedAt: Date;
}

// Assignment types
export type AssignmentStatus = 'not_started' | 'in_progress' | 'completed';
export type AssignmentType = 'homework' | 'exam' | 'project' | 'quiz' | 'lab' | 'other';

export interface Assignment {
  id: string;
  userId: string;
  courseId: string;
  courseName: string; // Denormalized for easier display
  courseColor: string; // Denormalized for easier display
  title: string;
  description?: string;
  type: AssignmentType;
  dueDate: Date;
  points?: number;
  earnedPoints?: number; // For grade tracking
  status: AssignmentStatus;
  brightspaceLink?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// View preferences
export type ViewType = 'calendar' | 'list' | 'timeline';

export interface ViewPreferences {
  currentView: ViewType;
  showCompletedAssignments: boolean;
  filterByCourses: string[]; // Course IDs to filter by
}

// Notification settings
export interface NotificationSettings {
  userId: string;
  dailySummary: boolean;
  dailySummaryTime: string; // e.g., "08:00"
  weeklyDigest: boolean;
  weeklyDigestDay: number; // 0-6, Sunday = 0
  upcomingDueDays: number; // Notify X days before due date
}

// Stats for dashboard
export interface CourseStats {
  courseId: string;
  courseName: string;
  totalAssignments: number;
  completedAssignments: number;
  upcomingAssignments: number;
  averageGrade?: number;
}
