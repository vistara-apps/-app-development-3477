import React, { useState } from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { Plus, FileText, Check, Clock } from 'lucide-react'

const FormsPage = () => {
  const { user } = useAuth()
  const { forms, addForm, submitForm } = useData()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showSubmissionModal, setShowSubmissionModal] = useState(false)
  const [selectedForm, setSelectedForm] = useState(null)
  const [newForm, setNewForm] = useState({
    title: '',
    description: '',
    expiryDate: ''
  })
  const [formSubmissionData, setFormSubmissionData] = useState({})

  const handleCreateForm = () => {
    addForm({
      ...newForm,
      expiryDate: new Date(newForm.expiryDate)
    })
    setNewForm({
      title: '',
      description: '',
      expiryDate: ''
    })
    setShowCreateForm(false)
  }

  const handleSubmitForm = () => {
    submitForm(selectedForm.formId, formSubmissionData, `${user.firstName} ${user.lastName}`)
    setFormSubmissionData({})
    setShowSubmissionModal(false)
    setSelectedForm(null)
  }

  const getSubmissionStatus = (form) => {
    return form.submissions.some(s => s.submitterId === user.userId) ? 'submitted' : 'pending'
  }

  const getUserSubmission = (form) => {
    return form.submissions.find(s => s.submitterId === user.userId)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-textPrimary">Digital Forms</h1>
            <p className="text-textSecondary">
              {user.role === 'teacher' && 'Create and manage digital forms for permissions and consent'}
              {user.role === 'parent' && 'Complete required forms and permissions'}
              {user.role === 'student' && 'View form completion status'}
            </p>
          </div>
          
          {user.role === 'teacher' && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Form
            </button>
          )}
        </div>

        {/* Create Form */}
        {showCreateForm && (
          <div className="card animate-slide-up">
            <h3 className="text-lg font-semibold mb-4">Create New Form</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Form Title</label>
                <input
                  type="text"
                  value={newForm.title}
                  onChange={(e) => setNewForm({...newForm, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="e.g., Field Trip Permission Slip"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={newForm.description}
                  onChange={(e) => setNewForm({...newForm, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  placeholder="Describe what this form is for and any important details"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Expiry Date</label>
                <input
                  type="date"
                  value={newForm.expiryDate}
                  onChange={(e) => setNewForm({...newForm, expiryDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateForm}
                  disabled={!newForm.title || !newForm.description || !newForm.expiryDate}
                  className="btn-primary disabled:opacity-50"
                >
                  Create Form
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Forms List */}
        <div className="space-y-4">
          {forms.map((form) => {
            const status = getSubmissionStatus(form)
            const submission = getUserSubmission(form)
            const isExpired = new Date(form.expiryDate) < new Date()
            
            return (
              <div key={form.formId} className="card animate-fade-in">
                <div className="flex flex-col lg:flex-row justify-between items-start space-y-4 lg:space-y-0">
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-textPrimary">{form.title}</h3>
                      <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                        <span className="text-sm text-textSecondary">
                          Due: {new Date(form.expiryDate).toLocaleDateString()}
                        </span>
                        {isExpired && (
                          <span className="px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full">
                            Expired
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-textSecondary mb-4">{form.description}</p>

                    {/* Parent/Student View */}
                    {(user.role === 'parent' || user.role === 'student') && (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
                        <div className="flex items-center space-x-2">
                          {status === 'submitted' ? (
                            <>
                              <Check className="w-4 h-4 text-green-600" />
                              <span className="text-sm text-green-600">
                                Submitted on {submission?.submissionDate.toLocaleDateString()}
                              </span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4 text-orange-500" />
                              <span className="text-sm text-orange-600">Pending completion</span>
                            </>
                          )}
                        </div>
                        
                        {status === 'pending' && !isExpired && user.role === 'parent' && (
                          <button
                            onClick={() => {
                              setSelectedForm(form)
                              setShowSubmissionModal(true)
                            }}
                            className="btn-primary"
                          >
                            Complete Form
                          </button>
                        )}
                      </div>
                    )}

                    {/* Teacher View */}
                    {user.role === 'teacher' && (
                      <div className="space-y-3">
                        <div className="text-sm text-textSecondary">
                          Responses: {form.submissions.length} total
                        </div>
                        
                        {form.submissions.length > 0 && (
                          <div className="space-y-2">
                            {form.submissions.map((submission) => (
                              <div key={submission.formSubmissionId} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                <div className="flex items-center space-x-3">
                                  <Check className="w-4 h-4 text-green-600" />
                                  <span className="font-medium">{submission.submitterName}</span>
                                </div>
                                <span className="text-xs text-textSecondary">
                                  {submission.submissionDate.toLocaleDateString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {forms.length === 0 && (
            <div className="card text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-textSecondary mb-2">No forms available</h3>
              <p className="text-textSecondary">
                {user.role === 'teacher' 
                  ? "Create your first digital form to streamline permissions and consent collection." 
                  : "Forms requiring completion will appear here."
                }
              </p>
            </div>
          )}
        </div>

        {/* Form Submission Modal */}
        {showSubmissionModal && selectedForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-96 overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Complete Form</h3>
              <p className="text-sm text-textSecondary mb-4">{selectedForm.title}</p>
              
              <div className="space-y-4">
                {/* Mock form fields - in real app, these would be dynamic */}
                <div>
                  <label className="block text-sm font-medium mb-2">Permission Granted</label>
                  <select
                    value={formSubmissionData.permission || ''}
                    onChange={(e) => setFormSubmissionData({...formSubmissionData, permission: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="">Select an option</option>
                    <option value="granted">Yes, I grant permission</option>
                    <option value="denied">No, I do not grant permission</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Emergency Contact</label>
                  <input
                    type="tel"
                    value={formSubmissionData.emergency_contact || ''}
                    onChange={(e) => setFormSubmissionData({...formSubmissionData, emergency_contact: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="Phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Additional Notes (Optional)</label>
                  <textarea
                    value={formSubmissionData.notes || ''}
                    onChange={(e) => setFormSubmissionData({...formSubmissionData, notes: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                    placeholder="Any additional information..."
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowSubmissionModal(false)
                      setSelectedForm(null)
                      setFormSubmissionData({})
                    }}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitForm}
                    disabled={!formSubmissionData.permission}
                    className="btn-primary disabled:opacity-50"
                  >
                    Submit Form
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

export default FormsPage