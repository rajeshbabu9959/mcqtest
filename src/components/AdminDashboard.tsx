import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Test, Response } from '../types';
import ExcelUploader from './ExcelUploader';
import { format } from 'date-fns';
import { ClipboardList, Users, History, ChevronRight } from 'lucide-react';

export default function AdminDashboard() {
  const [tests, setTests] = useState<Test[]>([]);
  const [responses, setResponses] = useState<Response[]>([]);
  const [activeTab, setActiveTab] = useState<'tests' | 'responses'>('tests');

  useEffect(() => {
    const qTests = query(collection(db, 'tests'), orderBy('createdAt', 'desc'));
    const unsubTests = onSnapshot(qTests, (snapshot) => {
      setTests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Test)));
    });

    const qResponses = query(collection(db, 'responses'), orderBy('timestamp', 'desc'));
    const unsubResponses = onSnapshot(qResponses, (snapshot) => {
      setResponses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Response)));
    });

    return () => {
      unsubTests();
      unsubResponses();
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage tests and monitor student performance</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'tests' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Tests
          </button>
          <button
            onClick={() => setActiveTab('responses')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'responses' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Responses
          </button>
        </div>
      </div>

      {activeTab === 'tests' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <ExcelUploader />
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-bottom border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-slate-400" />
                <h2 className="font-semibold text-slate-700">Available Tests ({tests.length})</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {tests.map((test) => (
                  <div key={test.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-slate-900">{test.title}</h3>
                      <p className="text-xs text-slate-500">
                        {test.questions.length} Questions • Uploaded {format(test.createdAt.toDate(), 'MMM d, yyyy HH:mm')}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
                ))}
                {tests.length === 0 && (
                  <div className="p-8 text-center text-slate-400 italic">
                    No tests uploaded yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-bottom border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" />
            <h2 className="font-semibold text-slate-700">Student Responses ({responses.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Student</th>
                  <th className="px-6 py-3 font-semibold">Test</th>
                  <th className="px-6 py-3 font-semibold">Score</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {responses.map((resp) => (
                  <tr key={resp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{resp.studentName}</div>
                      <div className="text-xs text-slate-500">{resp.sucId} • {resp.group} ({resp.year})</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{resp.testTitle}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        (resp.score / resp.totalQuestions) >= 0.7 ? 'bg-emerald-100 text-emerald-700' : 
                        (resp.score / resp.totalQuestions) >= 0.4 ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {resp.score} / {resp.totalQuestions}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {format(resp.timestamp.toDate(), 'MMM d, HH:mm')}
                    </td>
                  </tr>
                ))}
                {responses.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400 italic">
                      No responses yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
