export interface User {
  userId: string;
  email: string;
  role: 'teacher' | 'student' | 'parent';
  firstName: string;
  lastName: string;
  schoolId: string;
  studentIds?: string[];
  avatar?: string;
}

export interface School {
  schoolId: string;
  name: string;
  address: string;
  contactInfo: string;
}

export interface Class {
  classId: string;
  name: string;
  gradeLevel: string;
  teacherId: string;
  schoolId: string;
  students: string[];
}

export interface Assignment {
  assignmentId: string;
  classId: string;
  title: string;
  description: string;
  dueDate: string;
  points: number;
  submissionType: 'text' | 'file';
  status?: 'pending' | 'submitted' | 'graded';
  grade?: number;
}

export interface Submission {
  submissionId: string;
  assignmentId: string;
  studentId: string;
  submissionDate: string;
  grade?: number;
  status: 'pending' | 'submitted' | 'graded';
  content?: string;
}

export interface Message {
  messageId: string;
  senderId: string;
  receiverId?: string;
  content: string;
  timestamp: string;
  type: 'direct' | 'announcement' | 'class';
  classId?: string;
  isTranslated?: boolean;
  originalLanguage?: string;
}

export interface Form {
  formId: string;
  title: string;
  description: string;
  creationDate: string;
  expiryDate: string;
  fields: FormField[];
  responses?: number;
}

export interface FormField {
  fieldId: string;
  type: 'text' | 'select' | 'checkbox' | 'textarea';
  label: string;
  required: boolean;
  options?: string[];
}

export interface FormSubmission {
  formSubmissionId: string;
  formId: string;
  submitterId: string;
  submissionDate: string;
  formData: Record<string, any>;
}

export interface AttendanceRecord {
  recordId: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
}