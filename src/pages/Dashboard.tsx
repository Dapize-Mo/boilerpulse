import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserCourses, getUserAssignments } from '../services/firestore';
import type { Course, Assignment, CourseStats } from '../types';
import { Card } from '../components/common';
import { CourseCard } from '../components/dashboard/CourseCard';
import { UpcomingAssignments } from '../components/dashboard/UpcomingAssignments';
import { Plus } from 'lucide-react';
import { Button } from '../components/common';
import { AddCourseModal } from '../components/dashboard/AddCourseModal';
import { AddAssignmentModal } from '../components/assignments/AddAssignmentModal';
import { isAfter, isBefore, addDays } from 'date-fns';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courseStats, setCourseStats] = useState<CourseStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showAddAssignment, setShowAddAssignment] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [coursesData, assignmentsData] = await Promise.all([
        getUserCourses(user.uid),
        getUserAssignments(user.uid),
      ]);

      setCourses(coursesData);
      setAssignments(assignmentsData);

      // Calculate stats
      const stats = coursesData.map((course) => {
        const courseAssignments = assignmentsData.filter(
          (a) => a.courseId === course.id
        );
        const completed = courseAssignments.filter(
          (a) => a.status === 'completed'
        ).length;
        const upcoming = courseAssignments.filter(
          (a) =>
            a.status !== 'completed' &&
            isAfter(a.dueDate, new Date()) &&
            isBefore(a.dueDate, addDays(new Date(), 7))
        ).length;

        const gradesWithPoints = courseAssignments.filter(
          (a) => a.earnedPoints !== undefined && a.points !== undefined
        );
        const averageGrade =
          gradesWithPoints.length > 0
            ? gradesWithPoints.reduce(
              (sum, a) => sum + ((a.earnedPoints! / a.points!) * 100),
              0
            ) / gradesWithPoints.length
            : undefined;

        return {
          courseId: course.id,
          courseName: course.name,
          totalAssignments: courseAssignments.length,
          completedAssignments: completed,
          upcomingAssignments: upcoming,
          averageGrade,
        };
      });

      setCourseStats(stats);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back, {user?.displayName || 'Student'}!
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAddCourse(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Course
          </Button>
          <Button onClick={() => setShowAddAssignment(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Assignment
          </Button>
        </div>
      </div>

      {courses.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No courses yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Get started by adding your first course
            </p>
            <Button onClick={() => setShowAddCourse(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Course
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Your Courses
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const stats = courseStats.find((s) => s.courseId === course.id);
                return (
                  <CourseCard
                    key={course.id}
                    course={course}
                    stats={stats}
                    onUpdate={loadData}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Upcoming Assignments
            </h2>
            <UpcomingAssignments
              assignments={assignments}
              onUpdate={loadData}
            />
          </div>
        </>
      )}

      <AddCourseModal
        isOpen={showAddCourse}
        onClose={() => setShowAddCourse(false)}
        onSuccess={loadData}
      />

      <AddAssignmentModal
        isOpen={showAddAssignment}
        onClose={() => setShowAddAssignment(false)}
        courses={courses}
        onSuccess={loadData}
      />
    </div>
  );
};
