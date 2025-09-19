import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Plus, Calendar, FileText } from 'lucide-react';

export function AssignmentList() {
  const { state, dispatch } = useApp();
  const { assignments, classes, currentUser, selectedClass } = state;
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    points: 0,
    classId: selectedClass?.classId || '',
    submissionType: 'text' as 'text' | 'file'
  });

  const userAssignments = currentUser?.role === 'teacher'
    ? assignments.filter(a => {
        const assignmentClass = classes.find(c => c.classId === a.classId);
        return assignmentClass?.teacherId === currentUser.userId;
      })
    : assignments.filter(a => {
        const assignmentClass = classes.find(c => c.classId === a.classId);
        return assignmentClass?.students.includes(currentUser?.userId || '');
      });

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    
    const assignment = {
      assignmentId: Date.now().toString(),
      ...newAssignment,
      status: 'pending' as const
    };

    dispatch({ type: 'ADD_ASSIGNMENT', payload: assignment });
    setShowCreateForm(false);
    setNewAssignment({
      title: '',
      description: '',
      dueDate: '',
      points: 0,
      classId: selectedClass?.classId || '',
      submissionType: 'text'
    });
  };

  const handleSubmitAssignment = (assignmentId: string) => {
    const assignment = assignments.find(a => a.assignmentId === assignmentId);
    if (assignment) {
      dispatch({
        type: 'UPDATE_ASSIGNMENT',
        payload: { ...assignment, status: 'submitted' }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading text-textPrimary">Assignments</h1>
          {selectedClass && (
            <p className="caption mt-1">Class: {selectedClass.name}</p>
          )}
        </div>
        {currentUser?.role === 'teacher' && (
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Assignment
          </Button>
        )}
      </div>

      {/* Create Assignment Form */}
      {showCreateForm && (
        <Card variant="elevated">
          <form onSubmit={handleCreateAssignment} className="space-y-4">
            <h3 className="text-lg font-semibold text-textPrimary">Create New Assignment</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Title"
                value={newAssignment.title}
                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                required
              />
              
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-1">
                  Class
                </label>
                <select
                  value={newAssignment.classId}
                  onChange={(e) => setNewAssignment({ ...newAssignment, classId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                >
                  <option value="">Select a class</option>
                  {classes
                    .filter(c => c.teacherId === currentUser?.userId)
                    .map(c => (
                      <option key={c.classId} value={c.classId}>{c.name}</option>
                    ))
                  }
                </select>
              </div>
            </div>

            <TextArea
              label="Description"
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              rows={3}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Due Date"
                type="datetime-local"
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                required
              />
              
              <Input
                label="Points"
                type="number"
                value={newAssignment.points}
                onChange={(e) => setNewAssignment({ ...newAssignment, points: parseInt(e.target.value) })}
                min="0"
                required
              />
            </div>

            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create Assignment</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Assignments List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {userAssignments.map((assignment) => {
          const assignmentClass = classes.find(c => c.classId === assignment.classId);
          const isOverdue = new Date(assignment.dueDate) < new Date();
          
          return (
            <Card key={assignment.assignmentId} variant="elevated">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-textPrimary">{assignment.title}</h3>
                    <p className="caption">{assignmentClass?.name}</p>
                  </div>
                  <Badge 
                    variant={
                      assignment.status === 'submitted' ? 'success' :
                      assignment.status === 'graded' ? 'info' :
                      isOverdue ? 'error' : 'warning'
                    }
                  >
                    {assignment.status === 'graded' && assignment.grade 
                      ? `${assignment.grade}/${assignment.points}` 
                      : assignment.status
                    }
                  </Badge>
                </div>

                <p className="body text-textSecondary">{assignment.description}</p>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-textSecondary">
                    <Calendar className="w-4 h-4 mr-1" />
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </div>
                  <span className="font-medium text-textPrimary">{assignment.points} points</span>
                </div>

                {currentUser?.role === 'student' && assignment.status === 'pending' && (
                  <div className="flex space-x-2">
                    <Button 
                      size="sm"
                      onClick={() => handleSubmitAssignment(assignment.assignmentId)}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Submit
                    </Button>
                  </div>
                )}

                {currentUser?.role === 'teacher' && (
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                    <span className="caption">
                      {assignmentClass?.students.length || 0} students
                    </span>
                    <Button variant="outline" size="sm">
                      View Submissions
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {userAssignments.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-textSecondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-textPrimary mb-2">No Assignments</h3>
            <p className="caption">
              {currentUser?.role === 'teacher' 
                ? "Create your first assignment to get started."
                : "No assignments have been posted yet."
              }
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}