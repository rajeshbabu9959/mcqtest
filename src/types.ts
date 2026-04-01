import { Timestamp } from 'firebase/firestore';

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number; // 0-3
}

export interface Test {
  id: string;
  title: string;
  questions: Question[];
  createdAt: Timestamp;
}

export interface Response {
  id: string;
  testId: string;
  testTitle: string;
  sucId: string;
  studentName: string;
  group: string;
  year: string;
  score: number;
  totalQuestions: number;
  timestamp: Timestamp;
  uid: string;
}

export interface StudentInfo {
  sucId: string;
  name: string;
  group: string;
  year: string;
}
