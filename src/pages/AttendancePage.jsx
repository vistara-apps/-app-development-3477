import React, { useState } from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { Calendar, Users, Check, X, AlertCircle } from 'lucide-react'

const AttendancePage = () => {
  const { user } = useAuth()
  const { attendance, updateAttendance } = useData()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  
  // Mock student list for teachers
  const students = [
    { studentId: 'student-1', studentName: 'Alex Chen' },
    { studentId: 'student-2', studentName: 'Emma Wilson' },
    { studentId: 'student-3', studentName: 'Marcus Johnson' },
    { studentId: 'student-4', studentName: 'Sofia Rodriguez' },
    { studentId: 'student-5', studentName: 'David Kim' }
  ]

  const handleAttendanceChange = (studentId, status, notes = '') => {
    updateAttendance(studentId, new Date(selectedDate), status, notes)
  }

  const getAttendanceForDate = (studentId, date) => {
    return attendance.find(record => 
      record.studentId === studentId && 
      record.date.toDateString() === new Date(date).toDateString()
    )
  }

  const getAttendanceStats = () => {
    const totalRecords = attendance.length
    const presentCount = attendance.filter(r => r.status === 'present').length
    const absentCount = attendance.filter(r => r.status === 'absent').length
    const lateCount = attendance.filter(r => r.status === 'late').length
    
    return { totalRecords, presentCount, absentCount, lateCount }
  }

  const stats = getAttendanceStats()

  // Only teachers can access attendance page
  if (user.role !== 'teacher') {
    return (
      <AppShell>
        <div className="card text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-textSecondary mb-2">Access Restricted</h3>
          <p className="text-textSecondary">
            Attendance tracking is only available for teachers.
          </p>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-textPrimary">Attendance Tracking</h1>
          <p className="text-textSecondary">
            Record and manage student attendance for your classes
          </p>
        </div>

        {/* Date Selector and Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="card lg:col-span-1">
            <label className="block text-sm font-medium mb-2">Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card text-center">
              <div className="text-2xl font-bold text-green-600">{stats.presentCount}</div>
              <div className="text-sm text-textSecondary">Present</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-red-600">{stats.absentCount}</div>
              <div className="text-sm text-textSecondary">Absent</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.lateCount}</div>
              <div className="text-sm text-textSecondary">Late</div>
            </div>
          </div>
        </div>

        {/* Attendance Grid */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold flex items-center">
              <Users className="w-5 h-5 mr-2 text-accent" />
              Class Attendance - {new Date(selectedDate).toLocaleDateString()}
            </h2>
          </div>

          <div className="space-y-4">
            {students.map((student) => {
              const attendanceRecord = getAttendanceForDate(student.studentId, selectedDate)
              const status = attendanceRecord?.status || 'unmarked'
              
              return (
                <div key={student.studentId} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-50 rounded-lg space-y-3 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {student.studentName.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <span className="font-medium">{student.studentName}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAttendanceChange(student.studentId, 'present')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          status === 'present' 
                            ? 'bg-green-100 text-green-700 ring-2 ring-green-200' 
                            : 'bg-gray-100 text-gray-700 hover:bg-green-50'
                        }`}
                      >
                        <Check className="w-4 h-4 inline mr-1" />
                        Present
                      </button>
                      
                      <button
                        onClick={() => handleAttendanceChange(student.studentId, 'late')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          status === 'late' 
                            ? 'bg-orange-100 text-orange-700 ring-2 ring-orange-200' 
                            : 'bg-gray-100 text-gray-700 hover:bg-orange-50'
                        }`}
                      >
                        <Clock className="w-4 h-4 inline mr-1" />
                        Late
                      </button>
                      
                      <button
                        onClick={() => handleAttendanceChange(student.studentId, 'absent')}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          status === 'absent' 
                            ? 'bg-red-100 text-red-700 ring-2 ring-red-200' 
                            : 'bg-gray-100 text-gray-700 hover:bg-red-50'
                        }`}
                      >
                        <X className="w-4 h-4 inline mr-1" />
                        Absent
                      </button>
                    </div>

                    {status === 'absent' && (
                      <input
                        type="text"
                        placeholder="Reason (optional)"
                        defaultValue={attendanceRecord?.notes || ''}
                        onBlur={(e) => handleAttendanceChange(student.studentId, 'absent', e.target.value)}
                        className="px-2 py-1 text-sm border border-gray-300 rounded w-full sm:w-32"
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Attendance Overview */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-accent" />
            Recent Attendance Summary
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Date</th>
                  <th className="text-center py-2">Present</th>
                  <th className="text-center py-2">Late</th>
                  <th className="text-center py-2">Absent</th>
                  <th className="text-center py-2">Rate</th>
                </tr>
              </thead>
              <tbody>
                {/* Mock recent attendance data */}
                <tr className="border-b">
                  <td className="py-2">{new Date().toLocaleDateString()}</td>
                  <td className="text-center text-green-600">4</td>
                  <td className="text-center text-orange-600">0</td>
                  <td className="text-center text-red-600">1</td>
                  <td className="text-center">80%</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">{new Date(Date.now() - 86400000).toLocaleDateString()}</td>
                  <td className="text-center text-green-600">5</td>
                  <td className="text-center text-orange-600">0</td>
                  <td className="text-center text-red-600">0</td>
                  <td className="text-center">100%</td>
                </tr>
                <tr>
                  <td className="py-2">{new Date(Date.now() - 172800000).toLocaleDateString()}</td>
                  <td className="text-center text-green-600">4</td>
                  <td className="text-center text-orange-600">1</td>
                  <td className="text-center text-red-600">0</td>
                  <td className="text-center">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default AttendancePage