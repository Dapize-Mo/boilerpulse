import React from 'react';
import type { Assignment } from '../../types';
import { Card } from '../common';
import { format, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { CheckCircle, Circle, Clock } from 'lucide-react';

interface ListViewProps {
  assignments: Assignment[];
  onAssignmentClick: (assignment: Assignment) => void;
  onToggleComplete: (assignment: Assignment) => void;
}

export const ListView: React.FC<ListViewProps> = ({
  assignments,
  onAssignmentClick,
  onToggleComplete,
}) => {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 0 });
  const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const groupedAssignments = daysOfWeek.map((day) => ({
    date: day,
    assignments: assignments.filter((a) => isSameDay(a.dueDate, day)),
  }));

  return (
    <div className="space-y-4">
      {groupedAssignments.map(({ date, assignments: dayAssignments }) => (
        <Card key={date.toISOString()}>
          <div className="border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {format(date, 'EEEE, MMMM d')}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {dayAssignments.length} {dayAssignments.length === 1 ? 'assignment' : 'assignments'}
            </p>
          </div>

          {dayAssignments.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              No assignments due
            </p>
          ) : (
            <div className="space-y-3">
              {dayAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  onClick={() => onAssignmentClick(assignment)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleComplete(assignment);
                    }}
                    className="flex-shrink-0"
                  >
                    {assignment.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                    )}
                  </button>

                  <div
                    className="w-1 h-12 rounded-full flex-shrink-0"
                    style={{ backgroundColor: assignment.courseColor }}
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {assignment.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {assignment.courseName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {format(assignment.dueDate, 'h:mm a')}
                      </span>
                      {assignment.points && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          • {assignment.points} pts
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="px-2 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex-shrink-0">
                    {assignment.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};
