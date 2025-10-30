import React from 'react';
import type { Assignment } from '../../types';
import { Card } from '../common';
import { format, isToday, isTomorrow, isPast, isWithinInterval, addDays } from 'date-fns';
import { Clock, CheckCircle, Circle } from 'lucide-react';
import { updateAssignmentStatus } from '../../services/firestore';

interface UpcomingAssignmentsProps {
  assignments: Assignment[];
  onUpdate: () => void;
}

export const UpcomingAssignments: React.FC<UpcomingAssignmentsProps> = ({
  assignments,
  onUpdate,
}) => {
  const upcomingAssignments = assignments
    .filter((a) => a.status !== 'completed' && isWithinInterval(a.dueDate, {
      start: new Date(),
      end: addDays(new Date(), 7),
    }))
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const handleToggleComplete = async (assignment: Assignment) => {
    try {
      const newStatus = assignment.status === 'completed' ? 'not_started' : 'completed';
      await updateAssignmentStatus(assignment.id, newStatus);
      onUpdate();
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  const getDueDateLabel = (dueDate: Date) => {
    if (isPast(dueDate) && !isToday(dueDate)) {
      return { text: 'Overdue', className: 'text-red-600 dark:text-red-400' };
    }
    if (isToday(dueDate)) {
      return { text: 'Due today', className: 'text-orange-600 dark:text-orange-400' };
    }
    if (isTomorrow(dueDate)) {
      return { text: 'Due tomorrow', className: 'text-amber-600 dark:text-amber-400' };
    }
    return {
      text: `Due ${format(dueDate, 'MMM d')}`,
      className: 'text-gray-600 dark:text-gray-400',
    };
  };

  if (upcomingAssignments.length === 0) {
    return (
      <Card>
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-3" />
          <p className="text-gray-600 dark:text-gray-400">
            No upcoming assignments this week!
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-3">
        {upcomingAssignments.map((assignment) => {
          const dueDateInfo = getDueDateLabel(assignment.dueDate);

          return (
            <div
              key={assignment.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <button
                onClick={() => handleToggleComplete(assignment)}
                className="flex-shrink-0"
              >
                {assignment.status === 'completed' ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                )}
              </button>

              <div
                className="w-1 h-8 rounded-full flex-shrink-0"
                style={{ backgroundColor: assignment.courseColor }}
              />

              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {assignment.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  {assignment.courseName} • {assignment.type}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Clock className={`w-4 h-4 ${dueDateInfo.className}`} />
                <span className={`text-sm font-medium ${dueDateInfo.className}`}>
                  {dueDateInfo.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
