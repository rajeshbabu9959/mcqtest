import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { db } from '../firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { Question } from '../types';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Download } from 'lucide-react';

export default function ExcelUploader() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const downloadSampleTemplate = () => {
    const data = [
      {
        'Question': 'What is the capital of France?',
        'Option A': 'London',
        'Option B': 'Berlin',
        'Option C': 'Paris',
        'Option D': 'Madrid',
        'Correct Answer': 'C'
      },
      {
        'Question': 'Which planet is known as the Red Planet?',
        'Option A': 'Earth',
        'Option B': 'Mars',
        'Option C': 'Jupiter',
        'Option D': 'Saturn',
        'Correct Answer': 'B'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sample Test");
    XLSX.writeFile(wb, "MCQ_Test_Template.xlsx");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        if (data.length === 0) {
          throw new Error('Excel sheet is empty');
        }

        const questions: Question[] = data.map((row, index) => {
          const question = row.Question || row.question;
          const options = [
            row['Option A'] || row.optionA || row.A,
            row['Option B'] || row.optionB || row.B,
            row['Option C'] || row.optionC || row.C,
            row['Option D'] || row.optionD || row.D,
          ].filter(Boolean);

          const correctStr = String(row['Correct Answer'] || row.correctAnswer || row.Correct).toUpperCase();
          let correctAnswer = -1;
          if (correctStr === 'A' || correctStr === '0') correctAnswer = 0;
          else if (correctStr === 'B' || correctStr === '1') correctAnswer = 1;
          else if (correctStr === 'C' || correctStr === '2') correctAnswer = 2;
          else if (correctStr === 'D' || correctStr === '3') correctAnswer = 3;

          if (!question || options.length < 2 || correctAnswer === -1) {
            throw new Error(`Invalid data at row ${index + 2}. Ensure Question, Options A-D, and Correct Answer (A, B, C, or D) are present.`);
          }

          return { question, options, correctAnswer };
        });

        const testTitle = file.name.replace(/\.[^/.]+$/, "");
        await addDoc(collection(db, 'tests'), {
          title: testTitle,
          questions,
          createdAt: Timestamp.now(),
        });

        setSuccess(true);
      } catch (err: any) {
        setError(err.message || 'Failed to parse Excel file');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
          Upload MCQ Test
        </h2>
        <button
          onClick={downloadSampleTemplate}
          className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Download className="w-3 h-3" />
          Sample Template
        </button>
      </div>
      <p className="text-slate-500 text-sm mb-6">
        Upload an Excel file with columns: <b>Question</b>, <b>Option A</b>, <b>Option B</b>, <b>Option C</b>, <b>Option D</b>, and <b>Correct Answer</b> (A, B, C, or D).
      </p>

      <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="w-8 h-8 text-slate-400 mb-2" />
          <p className="text-sm text-slate-500">
            {loading ? 'Processing...' : 'Click to upload or drag and drop'}
          </p>
        </div>
        <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} disabled={loading} />
      </label>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-emerald-700 text-sm">
          <CheckCircle2 className="w-4 h-4" />
          Test uploaded successfully!
        </div>
      )}
    </div>
  );
}
