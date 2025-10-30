import React from 'react';
import type { Course, CourseStats } from '../../types';
import { Card } from '../common';
import { BookOpen, ExternalLink, Trash2 } from 'lucide-react';
import { deleteCourse } from '../../services/firestore';

interface CourseCardProps {
  course: Course;
  stats?: CourseStats;
  onUpdate: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, stats, onUpdate }) => {
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this course? This will not delete associated assignments.')) {
      try {
        await deleteCourse(course.id);
        onUpdate();
      } catch (error) {
        console.error('Error deleting course:', error);
      }
    }
  };

  const progressPercentage = stats
    ? (stats.completedAssignments / stats.totalAssignments) * 100 || 0
    : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: course.color }}
          />
          <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
            {course.code}
          </h3>
        </div>
        <button
          onClick={handleDelete}
          className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-1">
        {course.name}
      </p>

      {stats && (
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600 dark:text-gray-400">Progress</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {stats.completedAssignments}/{stats.totalAssignments}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{
                  width: `${progressPercentage}%`,
                  backgroundColor: course.color,
                }}
              />
            </div>
          </div>

          {stats.averageGrade !== undefined && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Average Grade</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {stats.averageGrade.toFixed(1)}%
              </span>
            </div>
          )}

          {stats.upcomingAssignments > 0 && (
            <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
              <BookOpen className="w-4 h-4" />
              <span>{stats.upcomingAssignments} due this week</span>
            </div>
          )}
        </div>
      )}

      {course.brightspaceLink && (
        <a
          href={course.brightspaceLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline"
        >
          View in Brightspace
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </Card>
  );
};
