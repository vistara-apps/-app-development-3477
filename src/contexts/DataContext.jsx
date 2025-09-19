import React, { createContext, useContext, useState } from 'react'

const DataContext = createContext()

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

export const DataProvider = ({ children }) => {
  const [messages, setMessages] = useState([
    {
      messageId: '1',
      senderId: 'teacher-1',
      senderName: 'Ms. Johnson',
      receiverId: 'all',
      content: 'Welcome to the new school year! Please check the supply list in the assignments section.',
      timestamp: new Date('2024-01-15T09:00:00'),
      type: 'announcement',
      classId: 'class-1'
    },
    {
      messageId: '2',
      senderId: 'teacher-1',
      senderName: 'Ms. Johnson',
      receiverId: 'parent-1',
      content: 'Your child did excellent work on today\'s math assignment!',
      timestamp: new Date('2024-01-14T15:30:00'),
      type: 'direct',
      classId: null
    }
  ])

  const [assignments, setAssignments] = useState([
    {
      assignmentId: '1',
      classId: 'class-1',
      title: 'Math Worksheet Chapter 3',
      description: 'Complete exercises 1-20 on page 45. Show all your work.',
      dueDate: new Date('2024-01-20'),
      points: 100,
      submissionType: 'file',
      submissions: [
        {
          submissionId: '1',
          assignmentId: '1',
          studentId: 'student-1',
          studentName: 'Alex Chen',
          submissionDate: new Date('2024-01-18'),
          grade: 95,
          status: 'graded'
        }
      ]
    },
    {
      assignmentId: '2',
      classId: 'class-1',
      title: 'Science Fair Project Proposal',
      description: 'Submit a one-page proposal for your science fair project including hypothesis and methodology.',
      dueDate: new Date('2024-01-25'),
      points: 50,
      submissionType: 'text',
      submissions: []
    }
  ])

  const [forms, setForms] = useState([
    {
      formId: '1',
      title: 'Field Trip Permission Slip - Science Museum',
      description: 'Permission for field trip to the Science Museum on February 15th',
      creationDate: new Date('2024-01-10'),
      expiryDate: new Date('2024-02-10'),
      submissions: [
        {
          formSubmissionId: '1',
          formId: '1',
          submitterId: 'parent-1',
          submitterName: 'Maria Garcia',
          submissionDate: new Date('2024-01-12'),
          formData: { permission: 'granted', emergency_contact: '555-0123' }
        }
      ]
    },
    {
      formId: '2',
      title: 'Parent-Teacher Conference Scheduling',
      description: 'Schedule your parent-teacher conference for January',
      creationDate: new Date('2024-01-05'),
      expiryDate: new Date('2024-01-30'),
      submissions: []
    }
  ])

  const [attendance, setAttendance] = useState([
    {
      studentId: 'student-1',
      studentName: 'Alex Chen',
      date: new Date('2024-01-15'),
      status: 'present',
      notes: ''
    },
    {
      studentId: 'student-2',
      studentName: 'Emma Wilson',
      date: new Date('2024-01-15'),
      status: 'absent',
      notes: 'Sick'
    }
  ])

  const addMessage = (message) => {
    const newMessage = {
      ...message,
      messageId: Date.now().toString(),
      timestamp: new Date()
    }
    setMessages(prev => [newMessage, ...prev])
  }

  const addAssignment = (assignment) => {
    const newAssignment = {
      ...assignment,
      assignmentId: Date.now().toString(),
      submissions: []
    }
    setAssignments(prev => [newAssignment, ...prev])
  }

  const submitAssignment = (assignmentId, submission) => {
    setAssignments(prev => prev.map(assignment => {
      if (assignment.assignmentId === assignmentId) {
        return {
          ...assignment,
          submissions: [...assignment.submissions, {
            ...submission,
            submissionId: Date.now().toString(),
            submissionDate: new Date(),
            status: 'submitted'
          }]
        }
      }
      return assignment
    }))
  }

  const gradeSubmission = (assignmentId, submissionId, grade) => {
    setAssignments(prev => prev.map(assignment => {
      if (assignment.assignmentId === assignmentId) {
        return {
          ...assignment,
          submissions: assignment.submissions.map(submission => {
            if (submission.submissionId === submissionId) {
              return { ...submission, grade, status: 'graded' }
            }
            return submission
          })
        }
      }
      return assignment
    }))
  }

  const addForm = (form) => {
    const newForm = {
      ...form,
      formId: Date.now().toString(),
      creationDate: new Date(),
      submissions: []
    }
    setForms(prev => [newForm, ...prev])
  }

  const submitForm = (formId, formData, submitterName) => {
    setForms(prev => prev.map(form => {
      if (form.formId === formId) {
        return {
          ...form,
          submissions: [...form.submissions, {
            formSubmissionId: Date.now().toString(),
            formId,
            submitterId: Date.now().toString(),
            submitterName,
            submissionDate: new Date(),
            formData
          }]
        }
      }
      return form
    }))
  }

  const updateAttendance = (studentId, date, status, notes = '') => {
    setAttendance(prev => {
      const existing = prev.find(record => 
        record.studentId === studentId && 
        record.date.toDateString() === date.toDateString()
      )
      
      if (existing) {
        return prev.map(record => 
          record.studentId === studentId && 
          record.date.toDateString() === date.toDateString()
            ? { ...record, status, notes }
            : record
        )
      } else {
        return [...prev, {
          studentId,
          studentName: 'Student Name', // In real app, get from student data
          date,
          status,
          notes
        }]
      }
    })
  }

  const value = {
    messages,
    assignments,
    forms,
    attendance,
    addMessage,
    addAssignment,
    submitAssignment,
    gradeSubmission,
    addForm,
    submitForm,
    updateAttendance
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}