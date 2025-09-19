import React, { useState } from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { Plus, Calendar, FileText, Upload, Check, Star } from 'lucide-react'

const AssignmentsPage = () => {
  const { user } = useAuth()
  const { assignments, addAssignment, submitAssignment, gradeSubmission } = useData()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showSubmissionModal, setShowSubmissionModal] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    points: 100,
    submissionType: 'text'
  })
  const [submissionContent, setSubmissionContent] = useState('')

  const handleCreateAssignment = () => {
    addAssignment({
      ...newAssignment,
      classId: 'class-1',
      dueDate: new Date(newAssignment.dueDate)
    })
    setNewAssignment({
      title: '',
      description: '',
      dueDate: '',
      points: 100,
      submissionType: 'text'
    })
    setShowCreateForm(false)
  }

  const handleSubmitAssignment = () => {
    submitAssignment(selectedAssignment.assignmentId, {
      studentId: user.userId,
      studentName: `${user.firstName} ${user.lastName}`,
      content: submissionContent
    })
    setSubmissionContent('')
    setShowSubmissionModal(false)
    setSelectedAssignment(null)
  }

  const handleGradeSubmission = (assignmentId, submissionId, grade) => {
    gradeSubmission(assignmentId, submissionId, parseInt(grade))
  }

  const getSubmissionStatus = (assignment) => {
    if (user.role === 'student') {
      const submission = assignment.submissions.find(s => s.studentId === user.userId)
      return submission ? submission.status : 'not_submitted'
    }
    return null
  }

  const getSubmissionForStudent = (assignment) => {
    return assignment.submissions.find(s => s.studentId === user.userId)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-textPrimary">Assignments</h1>
            <p className="text-textSecondary">
              {user.role === 'teacher' && 'Create and manage assignments for your classes'}
              {user.role === 'student' && 'View and submit your assignments'}
              {user.role === 'parent' && "Track your child's assignment progress"}
            </p>
          </div>
          
          {user.role === 'teacher' && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Assignment
            </button>
          )}
        </div>

        {/* Create Assignment Form */}
        {showCreateForm && (
          <div className="card animate-slide-up">
            <h3 className="text-lg font-semibold mb-4">Create New Assignment</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Assignment title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment({...newAssignment, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  placeholder="Assignment description and instructions"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Due Date</label>
                  <input
                    type="date"
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Points</label>
                  <input
                    type="number"
                    value={newAssignment.points}
                    onChange={(e) => setNewAssignment({...newAssignment, points: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Submission Type</label>
                  <select
                    value={newAssignment.submissionType}
                    onChange={(e) => setNewAssignment({...newAssignment, submissionType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="text">Text Submission</option>
                    <option value="file">File Upload</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateAssignment}
                  disabled={!newAssignment.title || !newAssignment.description || !newAssignment.dueDate}
                  className="btn-primary disabled:opacity-50"
                >
                  Create Assignment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assignments List */}
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const status = getSubmissionStatus(assignment)
            const submission = getSubmissionForStudent(assignment)
            
            return (
              <div key={assignment.assignmentId} className="card animate-fade-in">
                <div className="flex flex-col lg:flex-row justify-between items-start space-y-4 lg:space-y-0">
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-textPrimary">{assignment.title}</h3>
                      <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                        <span className="flex items-center text-sm text-textSecondary">
                          <Calendar className="w-4 h-4 mr-1" />
                          Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                        <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">
                          {assignment.points} points
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-textSecondary mb-4">{assignment.description}</p>

                    {/* Student View */}
                    {user.role === 'student' && (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
                        <div className="flex items-center space-x-2">
                          {status === 'graded' && (
                            <div className="flex items-center space-x-2">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm font-medium">Grade: {submission?.grade}/{assignment.points}</span>
                            </div>
                          )}
                          {status === 'submitted' && (
                            <div className="flex items-center space-x-2 text-blue-600">
                              <Check className="w-4 h-4" />
                              <span className="text-sm">Submitted</span>
                            </div>
                          )}
                          {status === 'not_submitted' && (
                            <span className="text-sm text-orange-600">Not submitted</span>
                          )}
                        </div>
                        
                        {status === 'not_submitted' && (
                          <button
                            onClick={() => {
                              setSelectedAssignment(assignment)
                              setShowSubmissionModal(true)
                            }}
                            className="btn-primary flex items-center"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Submit Work
                          </button>
                        )}
                      </div>
                    )}

                    {/* Teacher View */}
                    {user.role === 'teacher' && (
                      <div className="space-y-3">
                        <div className="text-sm text-textSecondary">
                          Submissions: {assignment.submissions.length} total
                        </div>
                        
                        {assignment.submissions.length > 0 && (
                          <div className="space-y-2">
                            {assignment.submissions.map((submission) => (
                              <div key={submission.submissionId} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-gray-50 rounded-md space-y-2 sm:space-y-0">
                                <div className="flex items-center space-x-3">
                                  <span className="font-medium">{submission.studentName}</span>
                                  <span className="text-xs text-textSecondary">
                                    Submitted: {submission.submissionDate.toLocaleDateString()}
                                  </span>
                                </div>
                                
                                {submission.status === 'submitted' ? (
                                  <div className="flex items-center space-x-2">
                                    <input
                                      type="number"
                                      min="0"
                                      max={assignment.points}
                                      placeholder="Grade"
                                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          handleGradeSubmission(assignment.assignmentId, submission.submissionId, e.target.value)
                                        }
                                      }}
                                    />
                                    <span className="text-sm text-textSecondary">/ {assignment.points}</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center space-x-2 text-green-600">
                                    <Star className="w-4 h-4" />
                                    <span className="text-sm">Graded: {submission.grade}/{assignment.points}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Parent View */}
                    {user.role === 'parent' && (
                      <div className="text-sm text-textSecondary">
                        {submission ? (
                          <div className="flex items-center space-x-2">
                            {submission.status === 'graded' ? (
                              <>
                                <Star className="w-4 h-4 text-yellow-500" />
                                <span>Grade: {submission.grade}/{assignment.points}</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4 text-blue-600" />
                                <span>Submitted on {submission.submissionDate.toLocaleDateString()}</span>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-orange-600">Not yet submitted</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {assignments.length === 0 && (
            <div className="card text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-textSecondary mb-2">No assignments yet</h3>
              <p className="text-textSecondary">
                {user.role === 'teacher' 
                  ? "Create your first assignment to get started." 
                  : "Assignments will appear here when teachers post them."
                }
              </p>
            </div>
          )}
        </div>

        {/* Submission Modal */}
        {showSubmissionModal && selectedAssignment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-semibold mb-4">Submit Assignment</h3>
              <p className="text-sm text-textSecondary mb-4">{selectedAssignment.title}</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Submission</label>
                  <textarea
                    value={submissionContent}
                    onChange={(e) => setSubmissionContent(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                    placeholder="Enter your work here..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowSubmissionModal(false)
                      setSelectedAssignment(null)
                      setSubmissionContent('')
                    }}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitAssignment}
                    disabled={!submissionContent.trim()}
                    className="btn-primary disabled:opacity-50"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default AssignmentsPage