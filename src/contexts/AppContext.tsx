import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, Class, Assignment, Message, Form, AttendanceRecord } from '../types';

interface AppState {
  currentUser: User | null;
  classes: Class[];
  assignments: Assignment[];
  messages: Message[];
  forms: Form[];
  attendanceRecords: AttendanceRecord[];
  currentView: 'dashboard' | 'classes' | 'assignments' | 'messages' | 'forms' | 'attendance';
  selectedClass: Class | null;
}

type AppAction = 
  | { type: 'SET_USER'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_VIEW'; payload: AppState['currentView'] }
  | { type: 'SET_SELECTED_CLASS'; payload: Class | null }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'ADD_ASSIGNMENT'; payload: Assignment }
  | { type: 'UPDATE_ASSIGNMENT'; payload: Assignment }
  | { type: 'ADD_FORM'; payload: Form }
  | { type: 'UPDATE_ATTENDANCE'; payload: AttendanceRecord }
  | { type: 'LOAD_DATA'; payload: Partial<AppState> };

const initialState: AppState = {
  currentUser: null,
  classes: [],
  assignments: [],
  messages: [],
  forms: [],
  attendanceRecords: [],
  currentView: 'dashboard',
  selectedClass: null,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'LOGOUT':
      return { ...initialState };
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_SELECTED_CLASS':
      return { ...state, selectedClass: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, messages: [action.payload, ...state.messages] };
    case 'ADD_ASSIGNMENT':
      return { ...state, assignments: [action.payload, ...state.assignments] };
    case 'UPDATE_ASSIGNMENT':
      return {
        ...state,
        assignments: state.assignments.map(a => 
          a.assignmentId === action.payload.assignmentId ? action.payload : a
        )
      };
    case 'ADD_FORM':
      return { ...state, forms: [action.payload, ...state.forms] };
    case 'UPDATE_ATTENDANCE':
      return {
        ...state,
        attendanceRecords: [
          ...state.attendanceRecords.filter(r => 
            !(r.studentId === action.payload.studentId && r.date === action.payload.date)
          ),
          action.payload
        ]
      };
    case 'LOAD_DATA':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('educonnect-data');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        dispatch({ type: 'LOAD_DATA', payload: data });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    } else {
      // Load demo data
      loadDemoData();
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    if (state.currentUser) {
      localStorage.setItem('educonnect-data', JSON.stringify({
        currentUser: state.currentUser,
        classes: state.classes,
        assignments: state.assignments,
        messages: state.messages,
        forms: state.forms,
        attendanceRecords: state.attendanceRecords,
      }));
    }
  }, [state]);

  const loadDemoData = () => {
    const demoClasses: Class[] = [
      {
        classId: '1',
        name: 'Mathematics 101',
        gradeLevel: '9th Grade',
        teacherId: 'teacher1',
        schoolId: 'school1',
        students: ['student1', 'student2', 'student3']
      },
      {
        classId: '2',
        name: 'English Literature',
        gradeLevel: '10th Grade',
        teacherId: 'teacher1',
        schoolId: 'school1',
        students: ['student1', 'student4']
      }
    ];

    const demoMessages: Message[] = [
      {
        messageId: '1',
        senderId: 'teacher1',
        content: 'Welcome to the new semester! Please check your assignments.',
        timestamp: new Date().toISOString(),
        type: 'announcement',
        classId: '1'
      },
      {
        messageId: '2',
        senderId: 'teacher1',
        content: 'Parent-teacher conferences are scheduled for next week.',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        type: 'announcement'
      }
    ];

    const demoAssignments: Assignment[] = [
      {
        assignmentId: '1',
        classId: '1',
        title: 'Algebra Quiz Chapter 3',
        description: 'Complete problems 1-20 from chapter 3',
        dueDate: new Date(Date.now() + 604800000).toISOString(),
        points: 100,
        submissionType: 'text',
        status: 'pending'
      },
      {
        assignmentId: '2',
        classId: '2',
        title: 'Essay: Character Analysis',
        description: 'Write a 500-word character analysis of the protagonist',
        dueDate: new Date(Date.now() + 1209600000).toISOString(),
        points: 50,
        submissionType: 'text',
        status: 'pending'
      }
    ];

    const demoForms: Form[] = [
      {
        formId: '1',
        title: 'Field Trip Permission Slip',
        description: 'Permission for the upcoming science museum field trip',
        creationDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 1209600000).toISOString(),
        fields: [
          {
            fieldId: '1',
            type: 'checkbox',
            label: 'I give permission for my child to attend the field trip',
            required: true
          },
          {
            fieldId: '2',
            type: 'text',
            label: 'Emergency contact number',
            required: true
          }
        ],
        responses: 0
      }
    ];

    dispatch({
      type: 'LOAD_DATA',
      payload: {
        classes: demoClasses,
        messages: demoMessages,
        assignments: demoAssignments,
        forms: demoForms,
        attendanceRecords: []
      }
    });
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}