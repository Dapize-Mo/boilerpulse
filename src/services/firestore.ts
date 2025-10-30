import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Course, Assignment, AssignmentStatus } from '../types';

// Courses
export const createCourse = async (userId: string, courseData: Omit<Course, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
  const coursesRef = collection(db, 'courses');
  const now = Timestamp.now();

  const docRef = await addDoc(coursesRef, {
    ...courseData,
    userId,
    createdAt: now,
    updatedAt: now,
  });

  return docRef.id;
};

export const updateCourse = async (courseId: string, courseData: Partial<Course>) => {
  const courseRef = doc(db, 'courses', courseId);
  await updateDoc(courseRef, {
    ...courseData,
    updatedAt: Timestamp.now(),
  });
};

export const deleteCourse = async (courseId: string) => {
  const courseRef = doc(db, 'courses', courseId);
  await deleteDoc(courseRef);
};

export const getUserCourses = async (userId: string): Promise<Course[]> => {
  const coursesRef = collection(db, 'courses');
  const q = query(coursesRef, where('userId', '==', userId), orderBy('name'));

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as Course[];
};

// Assignments
export const createAssignment = async (
  userId: string,
  assignmentData: Omit<Assignment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
) => {
  const assignmentsRef = collection(db, 'assignments');
  const now = Timestamp.now();

  const docRef = await addDoc(assignmentsRef, {
    ...assignmentData,
    userId,
    dueDate: Timestamp.fromDate(assignmentData.dueDate),
    createdAt: now,
    updatedAt: now,
  });

  return docRef.id;
};

export const updateAssignment = async (assignmentId: string, assignmentData: Partial<Assignment>) => {
  const assignmentRef = doc(db, 'assignments', assignmentId);
  const updateData: any = {
    ...assignmentData,
    updatedAt: Timestamp.now(),
  };

  if (assignmentData.dueDate) {
    updateData.dueDate = Timestamp.fromDate(assignmentData.dueDate);
  }

  await updateDoc(assignmentRef, updateData);
};

export const deleteAssignment = async (assignmentId: string) => {
  const assignmentRef = doc(db, 'assignments', assignmentId);
  await deleteDoc(assignmentRef);
};

export const getUserAssignments = async (userId: string): Promise<Assignment[]> => {
  const assignmentsRef = collection(db, 'assignments');
  const q = query(assignmentsRef, where('userId', '==', userId), orderBy('dueDate'));

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    dueDate: doc.data().dueDate.toDate(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate(),
  })) as Assignment[];
};

export const updateAssignmentStatus = async (assignmentId: string, status: AssignmentStatus) => {
  await updateAssignment(assignmentId, { status });
};
