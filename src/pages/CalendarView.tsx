import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAuth } from '../contexts/AuthContext';
import { getUserAssignments } from '../services/firestore';
import type { Assignment, ViewType } from '../types';
import { Modal, Button } from '../components/common';
import { format } from 'date-fns';
import { CheckCircle, Circle, ExternalLink, Clock, Calendar as CalendarIcon, List, GitBranch } from 'lucide-react';
import { updateAssignmentStatus } from '../services/firestore';
import { ListView } from '../components/calendar/ListView';
import { TimelineView } from '../components/calendar/TimelineView';
import './CalendarView.css';

export const CalendarView: React.FC = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [viewType, setViewType] = useState<ViewType>('calendar');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const assignmentsData = await getUserAssignments(user.uid);
      setAssignments(assignmentsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (assignment: Assignment) => {
    try {
      const newStatus = assignment.status === 'completed' ? 'not_started' : 'completed';
      await updateAssignmentStatus(assignment.id, newStatus);
      await loadData();
      if (selectedAssignment && selectedAssignment.id === assignment.id) {
        setSelectedAssignment({ ...assignment, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  const events = assignments.map((assignment) => ({
    id: assignment.id,
    title: assignment.title,
    start: assignment.dueDate,
    backgroundColor: assignment.courseColor,
    borderColor: assignment.courseColor,
    extendedProps: {
      assignment,
    },
  }));

  const handleEventClick = (info: any) => {
    setSelectedAssignment(info.event.extendedProps.assignment);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const viewButtons = [
    { type: 'calendar' as ViewType, icon: CalendarIcon, label: 'Calendar' },
    { type: 'list' as ViewType, icon: List, label: 'List' },
    { type: 'timeline' as ViewType, icon: GitBranch, label: 'Timeline' },
  ];

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Assignments
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View all your assignments in one place
          </p>
        </div>

        <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          {viewButtons.map(({ type, icon: Icon, label }) => (
            <button
              key={type}
              onClick={() => setViewType(type)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                viewType === type
                  ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {viewType === 'calendar' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            events={events}
            eventClick={handleEventClick}
            height="auto"
            eventTimeFormat={{
              hour: 'numeric',
              minute: '2-digit',
              meridiem: 'short',
            }}
          />
        </div>
      )}

      {viewType === 'list' && (
        <ListView
          assignments={assignments}
          onAssignmentClick={setSelectedAssignment}
          onToggleComplete={handleToggleComplete}
        />
      )}

      {viewType === 'timeline' && (
        <TimelineView
          assignments={assignments}
          onAssignmentClick={setSelectedAssignment}
          onToggleComplete={handleToggleComplete}
        />
      )}

      {selectedAssignment && (
        <Modal
          isOpen={!!selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          title={selectedAssignment.title}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: selectedAssignment.courseColor }}
              />
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {selectedAssignment.courseName}
              </span>
              <span className="px-2 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                {selectedAssignment.type}
              </span>
            </div>

            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              <span>Due {format(selectedAssignment.dueDate, 'PPpp')}</span>
            </div>

            {selectedAssignment.points && (
              <div className="text-gray-600 dark:text-gray-400">
                <span className="font-medium">Points:</span> {selectedAssignment.points}
              </div>
            )}

            {selectedAssignment.description && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                  Description
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedAssignment.description}
                </p>
              </div>
            )}

            <div className="pt-4 flex gap-2">
              <Button
                onClick={() => handleToggleComplete(selectedAssignment)}
                variant={selectedAssignment.status === 'completed' ? 'secondary' : 'primary'}
                className="flex items-center gap-2"
              >
                {selectedAssignment.status === 'completed' ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Mark Incomplete
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4" />
                    Mark Complete
                  </>
                )}
              </Button>

              {selectedAssignment.brightspaceLink && (
                <Button
                  variant="secondary"
                  onClick={() => window.open(selectedAssignment.brightspaceLink, '_blank')}
                  className="flex items-center gap-2"
                >
                  View in Brightspace
                  <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
