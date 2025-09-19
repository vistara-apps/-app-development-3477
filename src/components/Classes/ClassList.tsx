import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Users, BookOpen } from 'lucide-react';

export function ClassList() {
  const { state, dispatch } = useApp();
  const { classes, currentUser } = state;

  const userClasses = currentUser?.role === 'teacher' 
    ? classes.filter(c => c.teacherId === currentUser.userId)
    : classes.filter(c => c.students.includes(currentUser?.userId || ''));

  const handleClassSelect = (classItem: any) => {
    dispatch({ type: 'SET_SELECTED_CLASS', payload: classItem });
    dispatch({ type: 'SET_VIEW', payload: 'assignments' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading text-textPrimary">My Classes</h1>
        {currentUser?.role === 'teacher' && (
          <Button>
            <BookOpen className="w-4 h-4 mr-2" />
            Create Class
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userClasses.map((classItem) => (
          <Card key={classItem.classId} variant="elevated" className="cursor-pointer hover:shadow-lg transition-shadow">
            <div onClick={() => handleClassSelect(classItem)}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-textPrimary">{classItem.name}</h3>
                <Badge variant="info">{classItem.gradeLevel}</Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center text-textSecondary">
                  <Users className="w-4 h-4 mr-2" />
                  <span className="caption">{classItem.students.length} students</span>
                </div>
                
                {currentUser?.role !== 'teacher' && (
                  <p className="caption">
                    Teacher: Ms. Johnson
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <Button variant="outline" size="sm" className="w-full">
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {userClasses.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <BookOpen className="w-12 h-12 text-textSecondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-textPrimary mb-2">No Classes Found</h3>
            <p className="caption mb-4">
              {currentUser?.role === 'teacher' 
                ? "Start by creating your first class."
                : "You're not enrolled in any classes yet."
              }
            </p>
            {currentUser?.role === 'teacher' && (
              <Button>Create Your First Class</Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}