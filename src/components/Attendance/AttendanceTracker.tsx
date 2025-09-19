import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Calendar, Users, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

export function AttendanceTracker() {
  const { state, dispatch } = useApp();
  const { classes, currentUser, attendanceRecords } = state;
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const userClasses = currentUser?.role === 'teacher' 
    ? classes.filter(c => c.teacherId === currentUser.userId)
    : [];

  const handleAttendanceChange = (studentId: string, status: 'present' | 'absent' | 'late' | 'excused') => {
    if (!selectedClass) return;

    const record = {
      recordId: `${selectedClass.classId}-${studentId}-${selectedDate}`,
      studentId,
      classId: selectedClass.classId,
      date: selectedDate,
      status,
      notes: ''
    };

    dispatch({ type: 'UPDATE_ATTENDANCE', payload: record });
  };

  const getAttendanceStatus = (studentId: string) => {
    const record = attendanceRecords.find(r => 
      r.studentId === studentId && 
      r.classId === selectedClass?.classId && 
      r.date === selectedDate
    );
    return record?.status || 'present';
  };

  const getAttendanceStats = () => {
    if (!selectedClass) return { present: 0, absent: 0, late: 0, excused: 0 };

    const todayRecords = attendanceRecords.filter(r => 
      r.classId === selectedClass.classId && r.date === selectedDate
    );

    return {
      present: todayRecords.filter(r => r.status === 'present').length,
      absent: todayRecords.filter(r => r.status === 'absent').length,
      late: todayRecords.filter(r => r.status === 'late').length,
      excused: todayRecords.filter(r => r.status === 'excused').length
    };
  };

  const stats = getAttendanceStats();

  if (currentUser?.role !== 'teacher') {
    return (
      <Card>
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-textSecondary mx-auto mb-4" />
          <h3 className="text-lg font-medium text-textPrimary mb-2">Access Restricted</h3>
          <p className="caption">Only teachers can access attendance tracking.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading text-textPrimary">Attendance Tracker</h1>
        <div className="flex items-center space-x-3">
          <Calendar className="w-5 h-5 text-textSecondary" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Class Selection */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {userClasses.map((classItem) => (
            <button
              key={classItem.classId}
              onClick={() => setSelectedClass(classItem)}
              className={`
                p-4 rounded-lg border-2 transition-colors text-left
                ${selectedClass?.classId === classItem.classId
                  ? 'border-primary bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <h3 className="font-semibold text-textPrimary">{classItem.name}</h3>
              <p className="caption">{classItem.gradeLevel}</p>
              <p className="caption">{classItem.students.length} students</p>
            </button>
          ))}
        </div>
      </Card>

      {selectedClass && (
        <>
          {/* Attendance Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="text-center">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-textPrimary">{stats.present}</p>
              <p className="caption">Present</p>
            </Card>
            <Card className="text-center">
              <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-textPrimary">{stats.absent}</p>
              <p className="caption">Absent</p>
            </Card>
            <Card className="text-center">
              <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-textPrimary">{stats.late}</p>
              <p className="caption">Late</p>
            </Card>
            <Card className="text-center">
              <AlertTriangle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-textPrimary">{stats.excused}</p>
              <p className="caption">Excused</p>
            </Card>
          </div>

          {/* Student Attendance List */}
          <Card>
            <h3 className="text-lg font-semibold text-textPrimary mb-4">
              {selectedClass.name} - {new Date(selectedDate).toLocaleDateString()}
            </h3>
            
            <div className="space-y-4">
              {selectedClass.students.map((studentId: string) => {
                const status = getAttendanceStatus(studentId);
                
                return (
                  <div key={studentId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar
                        initials="S"
                        alt={`Student ${studentId}`}
                      />
                      <div>
                        <p className="font-medium text-textPrimary">Student {studentId}</p>
                        <p className="caption">Grade 9</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={
                          status === 'present' ? 'success' :
                          status === 'absent' ? 'error' :
                          status === 'late' ? 'warning' : 'info'
                        }
                      >
                        {status}
                      </Badge>
                      
                      <div className="flex space-x-1">
                        {['present', 'absent', 'late', 'excused'].map((attendanceStatus) => (
                          <Button
                            key={attendanceStatus}
                            size="sm"
                            variant={status === attendanceStatus ? 'primary' : 'outline'}
                            onClick={() => handleAttendanceChange(studentId, attendanceStatus as any)}
                            className="capitalize"
                          >
                            {attendanceStatus.charAt(0).toUpperCase()}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      {userClasses.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-textSecondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-textPrimary mb-2">No Classes Found</h3>
            <p className="caption">Create a class to start tracking attendance.</p>
          </div>
        </Card>
      )}
    </div>
  );
}