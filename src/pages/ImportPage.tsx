import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserCourses, createAssignment } from '../services/firestore';
import type { Course } from '../types';
import { Card, Button } from '../components/common';
import { Upload, FileText, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import ICAL from 'ical.js';

interface ParsedAssignment {
  title: string;
  dueDate: Date;
  courseId?: string;
  description?: string;
  type: string;
}

export const ImportPage: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [parsedAssignments, setParsedAssignments] = useState<ParsedAssignment[]>([]);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    loadCourses();
  }, [user]);

  const loadCourses = async () => {
    if (!user) return;
    try {
      const coursesData = await getUserCourses(user.uid);
      setCourses(coursesData);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setParsedAssignments([]);
    setImported(false);

    try {
      if (file.name.endsWith('.csv')) {
        await parseCSV(file);
      } else if (file.name.endsWith('.ics')) {
        await parseICS(file);
      } else {
        setError('Unsupported file type. Please upload a .csv or .ics file.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to parse file');
      console.error('Error parsing file:', err);
    }
  };

  const parseCSV = async (file: File) => {
    return new Promise<void>((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          try {
            const assignments: ParsedAssignment[] = results.data
              .filter((row: any) => row.Name && row['Due Date'])
              .map((row: any) => ({
                title: row.Name || row.Title || row.Assignment,
                dueDate: new Date(row['Due Date'] || row.DueDate || row.Date),
                description: row.Description || row.Notes,
                type: row.Type || 'homework',
              }));

            setParsedAssignments(assignments);
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        error: (error) => {
          reject(error);
        },
      });
    });
  };

  const parseICS = async (file: File) => {
    const text = await file.text();
    const jcalData = ICAL.parse(text);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents('vevent');

    const assignments: ParsedAssignment[] = vevents.map((vevent) => {
      const event = new ICAL.Event(vevent);
      return {
        title: event.summary,
        dueDate: event.startDate.toJSDate(),
        description: event.description || undefined,
        type: 'homework',
      };
    });

    setParsedAssignments(assignments);
  };

  const handleImport = async () => {
    if (!user || parsedAssignments.length === 0) return;

    setImporting(true);
    setError(null);

    try {
      let defaultCourse = courses[0];

      for (const assignment of parsedAssignments) {
        // Try to match course by name in title
        const matchedCourse = courses.find((c) =>
          assignment.title.toLowerCase().includes(c.code.toLowerCase())
        ) || defaultCourse;

        if (matchedCourse) {
          await createAssignment(user.uid, {
            courseId: matchedCourse.id,
            courseName: matchedCourse.name,
            courseColor: matchedCourse.color,
            title: assignment.title,
            description: assignment.description,
            type: assignment.type as any,
            dueDate: assignment.dueDate,
            status: 'not_started',
          });
        }
      }

      setImported(true);
      setParsedAssignments([]);
    } catch (err: any) {
      setError(err.message || 'Failed to import assignments');
      console.error('Error importing assignments:', err);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Import Assignments
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Upload your Brightspace calendar export (.ics or .csv)
        </p>
      </div>

      {courses.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              Please add at least one course before importing assignments.
            </p>
          </div>
        </Card>
      )}

      {courses.length > 0 && (
        <>
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              How to Export from Brightspace
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
              <li>Log in to Brightspace and go to your Calendar</li>
              <li>Click the "Export" button in the top right</li>
              <li>Select "Export to .ics file" or download as CSV</li>
              <li>Upload the file below</li>
            </ol>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <input
                  type="file"
                  accept=".csv,.ics"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Click to upload
                </label>
                <span className="text-gray-600 dark:text-gray-400"> or drag and drop</span>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  .ics or .csv files only
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {imported && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Successfully imported assignments!
                  </p>
                </div>
              )}

              {parsedAssignments.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100">
                      Found {parsedAssignments.length} assignments
                    </h3>
                    <Button onClick={handleImport} disabled={importing}>
                      {importing ? 'Importing...' : 'Import All'}
                    </Button>
                  </div>

                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {parsedAssignments.map((assignment, index) => (
                      <div
                        key={index}
                        className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center gap-3"
                      >
                        <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                            {assignment.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {assignment.dueDate.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
