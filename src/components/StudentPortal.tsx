import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, Timestamp } from 'firebase/firestore';
import { Test, Response, StudentInfo } from '../types';
import { format } from 'date-fns';
import { BookOpen, History, User, GraduationCap, ArrowRight, CheckCircle2, XCircle, ClipboardCheck } from 'lucide-react';

interface StudentPortalProps {
  studentInfo: StudentInfo;
}

export default function StudentPortal({ studentInfo }: StudentPortalProps) {
  const [tests, setTests] = useState<Test[]>([]);
  const [history, setHistory] = useState<Response[]>([]);
  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    const qTests = query(collection(db, 'tests'), orderBy('createdAt', 'desc'));
    const unsubTests = onSnapshot(qTests, (snapshot) => {
      setTests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Test)));
    });

    const qHistory = query(
      collection(db, 'responses'),
      where('sucId', '==', studentInfo.sucId),
      orderBy('timestamp', 'desc')
    );
    const unsubHistory = onSnapshot(qHistory, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Response)));
    });

    return () => {
      unsubTests();
      unsubHistory();
    };
  }, [studentInfo.sucId]);

  const startTest = (test: Test) => {
    setActiveTest(test);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setTestResult(null);
  };

  const handleAnswer = (optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestion]: optionIndex }));
  };

  const submitTest = async () => {
    if (!activeTest) return;
    setIsSubmitting(true);

    let score = 0;
    activeTest.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });

    try {
      await addDoc(collection(db, 'responses'), {
        testId: activeTest.id,
        testTitle: activeTest.title,
        sucId: studentInfo.sucId,
        studentName: studentInfo.name,
        group: studentInfo.group,
        year: studentInfo.year,
        score,
        totalQuestions: activeTest.questions.length,
        timestamp: Timestamp.now(),
        uid: auth.currentUser?.uid,
      });

      setTestResult({ score, total: activeTest.questions.length });
    } catch (error) {
      console.error("Error submitting test:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (activeTest) {
    if (testResult) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Test Completed!</h2>
            <p className="text-slate-500 mb-6">Your responses have been recorded.</p>
            <div className="text-5xl font-black text-slate-900 mb-8">
              {testResult.score} <span className="text-slate-300 text-3xl">/ {testResult.total}</span>
            </div>
            <button
              onClick={() => setActiveTest(null)}
              className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-800 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      );
    }

    const q = activeTest.questions[currentQuestion];
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{activeTest.title}</h2>
            <p className="text-slate-500">Question {currentQuestion + 1} of {activeTest.questions.length}</p>
          </div>
          <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-300" 
              style={{ width: `${((currentQuestion + 1) / activeTest.questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <h3 className="text-xl font-medium text-slate-800 mb-8">{q.question}</h3>
          <div className="space-y-3">
            {q.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  selectedAnswers[currentQuestion] === idx
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-100 hover:border-slate-200 text-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    selectedAnswers[currentQuestion] === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={() => setCurrentQuestion(prev => prev - 1)}
            disabled={currentQuestion === 0}
            className="px-6 py-2 text-slate-500 font-medium disabled:opacity-30"
          >
            Previous
          </button>
          {currentQuestion === activeTest.questions.length - 1 ? (
            <button
              onClick={submitTest}
              disabled={isSubmitting || selectedAnswers[currentQuestion] === undefined}
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Finish Test'}
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              disabled={selectedAnswers[currentQuestion] === undefined}
              className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              Next Question
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <div className="absolute inset-0 bg-education-pattern pointer-events-none" />
      
      <div className="relative max-w-6xl mx-auto px-4 py-12">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Student Dashboard</h1>
            <p className="text-slate-500 text-lg">Welcome back, {studentInfo.name}. Ready for your next challenge?</p>
          </div>
          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
              {studentInfo.name.charAt(0)}
            </div>
            <div className="pr-4">
              <p className="text-sm font-bold text-slate-900">{studentInfo.name}</p>
              <p className="text-xs text-slate-500">{studentInfo.sucId}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-600" />
                Profile Details
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-400">Group</span>
                  <span className="text-sm font-semibold text-slate-700">{studentInfo.group}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-400">Year</span>
                  <span className="text-sm font-semibold text-slate-700">{studentInfo.year} Year</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-slate-400">Status</span>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold uppercase">Active</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-400" />
                  <h3 className="font-bold text-slate-700 text-sm">Exam History</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded-full border border-slate-100">
                  {history.length} ATTEMPTS
                </span>
              </div>
              <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
                {history.map((item) => (
                  <div key={item.id} className="p-5 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">{item.testTitle}</h4>
                      <div className={`flex flex-col items-end`}>
                        <span className={`text-sm font-black ${
                          (item.score / item.totalQuestions) >= 0.4 ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {item.score}/{item.totalQuestions}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                        {format(item.timestamp.toDate(), 'MMM d, yyyy')}
                      </p>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-1.5 h-1.5 rounded-full ${
                              i < Math.round((item.score / item.totalQuestions) * 5) ? 'bg-indigo-400' : 'bg-slate-100'
                            }`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="p-12 text-center text-slate-400 text-sm italic">
                    No exams taken yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-indigo-600" />
                Available Tests
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tests.map((test) => {
                const hasTaken = history.some(h => h.testId === test.id);
                return (
                  <div key={test.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden">
                    {/* Decorative background element */}
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-50 rounded-full group-hover:scale-150 transition-transform duration-500" />
                    
                    <div className="relative z-10">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <ClipboardCheck className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">{test.title}</h3>
                      <p className="text-sm text-slate-500 mb-8">{test.questions.length} Questions • Technical Assessment</p>
                      
                      <button
                        onClick={() => startTest(test)}
                        disabled={hasTaken}
                        className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                          hasTaken 
                            ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-xl shadow-slate-200'
                        }`}
                      >
                        {hasTaken ? (
                          <>
                            <CheckCircle2 className="w-5 h-5" />
                            Test Completed
                          </>
                        ) : (
                          <>
                            Start Assessment
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
              {tests.length === 0 && (
                <div className="col-span-full p-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 opacity-20" />
                  </div>
                  <p className="text-lg font-medium">No tests are currently available.</p>
                  <p className="text-sm">Check back later for new assessments.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
