import React from 'react';
import type { Assignment } from '../../types';
import { Card } from '../common';
import { format, isPast, isToday, isTomorrow, differenceInDays } from 'date-fns';
import { CheckCircle, Circle, Clock, AlertCircle } from 'lucide-react';

interface TimelineViewProps {
  assignments: Assignment[];
  onAssignmentClick: (assignment: Assignment) => void;
  onToggleComplete: (assignment: Assignment) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  assignments,
  onAssignmentClick,
  onToggleComplete,
}) => {
  const now = new Date();

  // Group assignments by status
  const overdue = assignments.filter(
    (a) => a.status !== 'completed' && isPast(a.dueDate) && !isToday(a.dueDate)
  );
  const today = assignments.filter((a) => isToday(a.dueDate));
  const tomorrow = assignments.filter((a) => isTomorrow(a.dueDate));
  const thisWeek = assignments.filter(
    (a) =>
      !isToday(a.dueDate) &&
      !isTomorrow(a.dueDate) &&
      differenceInDays(a.dueDate, now) > 0 &&
      differenceInDays(a.dueDate, now) <= 7
  );
  const later = assignments.filter((a) => differenceInDays(a.dueDate, now) > 7);
  const completed = assignments.filter((a) => a.status === 'completed');

  const sections = [
    { title: 'Overdue', items: overdue, color: 'text-red-600 dark:text-red-400', icon: AlertCircle },
    { title: 'Due Today', items: today, color: 'text-orange-600 dark:text-orange-400', icon: Clock },
    { title: 'Due Tomorrow', items: tomorrow, color: 'text-amber-600 dark:text-amber-400', icon: Clock },
    { title: 'This Week', items: thisWeek, color: 'text-blue-600 dark:text-blue-400', icon: Clock },
    { title: 'Later', items: later, color: 'text-gray-600 dark:text-gray-400', icon: Clock },
    { title: 'Completed', items: completed, color: 'text-green-600 dark:text-green-400', icon: CheckCircle },
  ];

  return (
    <div className="space-y-6">
      {sections.map(
        ({ title, items, color, icon: Icon }) =>
          items.length > 0 && (
            <div key={title}>
              <div className="flex items-center gap-2 mb-4">
                <Icon className={`w-5 h-5 ${color}`} />
                <h3 className={`text-lg font-semibold ${color}`}>
                  {title} ({items.length})
                </h3>
              </div>

              <div className="space-y-3">
                {items.map((assignment) => (
                  <Card
                    key={assignment.id}
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => onAssignmentClick(assignment)}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleComplete(assignment);
                        }}
                        className="flex-shrink-0"
                      >
                        {assignment.status === 'completed' ? (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                        )}
                      </button>

                      <div
                        className="w-1 h-16 rounded-full flex-shrink-0"
                        style={{ backgroundColor: assignment.courseColor }}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate text-lg">
                              {assignment.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                              {assignment.courseName}
                            </p>
                          </div>

                          <span className="px-3 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex-shrink-0">
                            {assignment.type}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{format(assignment.dueDate, 'MMM d, h:mm a')}</span>
                          </div>
                          {assignment.points && (
                            <span>{assignment.points} points</span>
                          )}
                        </div>

                        {assignment.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">
                            {assignment.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )
      )}
    </div>
  );
};
