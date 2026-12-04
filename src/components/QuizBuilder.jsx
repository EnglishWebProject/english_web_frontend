import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authenticatedFetch } from '../utils/authFetch';

export default function QuizBuilder() {
  const [source, setSource] = useState('vocabulary');
  const [sourceId, setSourceId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [types, setTypes] = useState(['multiple-choice', 'fill-in-blank']);
  const [difficulty, setDifficulty] = useState('');
  const [questions, setQuestions] = useState([]);
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState('');
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

  useEffect(() => {
    if (source !== 'flashcards') return undefined;
    if (!currentUser?.token) {
      setDocumentsError('Please log in again to load your documents.');
      return undefined;
    }

    const controller = new AbortController();
    setDocumentsLoading(true);
    setDocumentsError('');

    const loadDocuments = async () => {
      try {
        const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/documents', {
          headers: { Authorization: `Bearer ${currentUser.token}` },
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load documents');
        }
        if (!Array.isArray(data.documents)) {
          throw new Error('The documents service returned an invalid response');
        }
        setDocuments(data.documents);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          setDocumentsError(err.message || 'Failed to load documents');
        }
      } finally {
        if (!controller.signal.aborted) {
          setDocumentsLoading(false);
        }
      }
    };

    loadDocuments();
    return () => controller.abort();
  }, [source, currentUser?.token]);

  const generatePreview = async () => {
    if (!currentUser?.token) {
      setMessage('Please log in again to generate a quiz.');
      return;
    }
    const parsedQuestionCount = Number(questionCount);
    if (!Number.isInteger(parsedQuestionCount) || parsedQuestionCount < 10 || parsedQuestionCount > 40) {
      setMessage('Choose between 10 and 40 questions.');
      return;
    }
    if ((source === 'vocabulary' || source === 'flashcards') && !sourceId) {
      setMessage(source === 'flashcards' ? 'Please select a document.' : 'Please select a vocabulary topic.');
      return;
    }
    if (!types.length) {
      setMessage('Select at least one question type.');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/quizzes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
        body: JSON.stringify({ source, source_id: sourceId, question_count: parsedQuestionCount, types, difficulty: difficulty || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuestions(data.questions);
        setPreview(true);
      } else {
        setMessage(data.error || 'Failed to generate quiz');
      }
    } catch (err) {
      setMessage('Server error');
    } finally {
      setLoading(false);
    }
  };

  const saveQuiz = async () => {
    if (!currentUser?.token) {
      setMessage('Please log in again to save a quiz.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
        body: JSON.stringify({
          major_id: currentUser.major_id || 1,
          title: `Quiz ${new Date().toLocaleDateString()}`,
          question_count: questions.length,
          questions,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Quiz saved successfully!');
        setPreview(false);
        setQuestions([]);
      } else {
        setMessage(data.error || 'Failed to save quiz');
      }
    } catch (err) {
      setMessage('Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <Link to="/quizzes">← Back to Quiz List</Link>
      </nav>

      {!preview ? (
        <>
          <h1>Create Quiz</h1>

          <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.5rem', background: '#fff', marginBottom: '1.5rem' }}>
            <h2 style={{ marginTop: 0 }}>Quiz Settings</h2>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Question Source</label>
              <select
                value={source}
                onChange={(e) => {
                  setSource(e.target.value);
                  setSourceId('');
                  setDifficulty('');
                  setDocumentsError('');
                }}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
              >
                <option value="vocabulary">CS Vocabulary Topic</option>
                <option value="all-vocabulary">All CS Vocabulary</option>
                <option value="flashcards">Flashcards from a document</option>
              </select>
            </div>

            {source === 'vocabulary' && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Topic</label>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
                >
                  <option value="">Select a topic</option>
                  <option value="programming-basics">Programming Basics</option>
                  <option value="data-structures">Data Structures</option>
                  <option value="algorithms">Algorithms</option>
                  <option value="databases">Databases</option>
                  <option value="web-development">Web Development</option>
                </select>
              </div>
            )}

            {source === 'flashcards' && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Flashcard document</label>
                <select
                  aria-label="Flashcard document"
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  required
                  disabled={documentsLoading || documents.length === 0}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
                >
                  <option value="" disabled>
                    {documentsLoading ? 'Loading documents...' : documents.length ? 'Select a document' : 'No documents available'}
                  </option>
                  {documents.map((document) => (
                    <option key={document.id} value={document.id}>{document.title}</option>
                  ))}
                </select>
                {documentsError && <p role="alert" style={{ color: '#b91c1c' }}>{documentsError}</p>}
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Number of Questions</label>
              <input
                type="number"
                min="10"
                max="40"
                step="1"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                style={{ width: '120px', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Question Types</label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={types.includes('multiple-choice')}
                    onChange={(e) => {
                      const nextTypes = e.target.checked
                        ? [...types, 'multiple-choice']
                        : types.filter((t) => t !== 'multiple-choice');
                      if (nextTypes.length) {
                        setTypes(nextTypes);
                        setMessage('');
                      } else {
                        setMessage('Select at least one question type.');
                      }
                    }}
                  />
                  Multiple Choice
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={types.includes('fill-in-blank')}
                    onChange={(e) => {
                      const nextTypes = e.target.checked
                        ? [...types, 'fill-in-blank']
                        : types.filter((t) => t !== 'fill-in-blank');
                      if (nextTypes.length) {
                        setTypes(nextTypes);
                        setMessage('');
                      } else {
                        setMessage('Select at least one question type.');
                      }
                    }}
                  />
                  Fill in Blank
                </label>
              </div>
            </div>

            {source !== 'flashcards' && <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Difficulty (optional)</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                style={{ width: '150px', padding: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
              >
                <option value="">Any</option>
                <option value="1">Beginner</option>
                <option value="2">Intermediate</option>
                <option value="3">Advanced</option>
              </select>
            </div>}
          </div>

          {message && <p style={{ color: 'red', marginBottom: '1rem' }}>{message}</p>}

          <button
            onClick={generatePreview}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Generating...' : 'Generate Quiz Preview'}
          </button>
        </>
      ) : (
        <>
          <h1>Quiz Preview</h1>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            {questions.length} questions generated. Review and save.
          </p>

          {questions.map((q, i) => (
            <div key={i} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem', background: '#fff' }}>
              <p style={{ fontWeight: 600, margin: '0 0 1rem' }}>{i + 1}. {q.question_text}</p>
              {q.type === 'multiple-choice' && (
                <div>
                  {q.options.map((opt, j) => (
                    <div key={j} style={{ marginBottom: '0.5rem' }}>
                      <input type="radio" name={`q${i}`} value={j} defaultChecked={j === q.correct_answer} disabled />
                      <label>{String.fromCharCode(65 + j)}. {opt}</label>
                    </div>
                  ))}
                </div>
              )}
              {q.type === 'fill-in-blank' && (
                <div>
                  <p style={{ color: '#666', fontSize: '0.9rem' }}>Answer: {q.correct_answer}</p>
                </div>
              )}
              <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>Explanation: {q.explanation}</p>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between', marginTop: '1rem' }}>
            <button
              onClick={() => setPreview(false)}
              style={{ padding: '0.75rem 1.5rem', background: '#e5e7eb', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              Regenerate
            </button>
            <button
              onClick={saveQuiz}
              disabled={loading}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 600,
              }}
            >
              {loading ? 'Saving...' : 'Save Quiz'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
