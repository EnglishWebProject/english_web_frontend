import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authenticatedFetch } from '../utils/authFetch';

export default function QuizTaker() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const navigate = useNavigate();

  useEffect(() => {
    loadQuiz();
  }, [id]);

  const loadQuiz = async () => {
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/quizzes/${id}/questions`, {
        headers: {
          Authorization: `Bearer ${currentUser?.token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setQuiz(data.quiz);
      } else {
        alert(data.error || 'Failed to load quiz');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionIndex, answer) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: answer }));
  };

  const nextQuestion = () => {
    if (currentQuestion < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitQuiz = async () => {
    if (!currentUser?.token) {
      alert('Please log in first');
      return;
    }
    const answerArray = quiz.questions.map((_, i) => ({
      question_id: quiz.questions[i].id,
      answer: answers[i] ?? '',
    }));
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/quizzes/${id}/attempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
        body: JSON.stringify({ answers: answerArray }),
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/quizzes/${id}/result/${data.attempt.id}`, {
          state: {
            quizId: id,
            score: data.score,
            correct: data.correct,
            total: data.total,
            gradedAnswers: data.gradedAnswers,
            quizTitle: quiz.title,
          },
        });
      } else {
        alert(data.error || 'Failed to submit quiz');
      }
    } catch (err) {
      alert('Server error');
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (!quiz) return <div style={{ padding: '2rem', textAlign: 'center' }}>Quiz not found</div>;

  const q = quiz.questions[currentQuestion];

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <Link to={`/quizzes/${id}`}>← Back to Quiz</Link>
      </nav>

      <h1>{quiz.title}</h1>
      <p style={{ color: '#666' }}>
        Question {currentQuestion + 1} of {quiz.questions.length}
      </p>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2rem', background: '#fff', minHeight: '400px' }}>
        <p style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>{q.question_text}</p>

        {q.type === 'multiple-choice' && (
          <div>
            {q.options.map((opt, j) => (
              <div key={j} style={{ marginBottom: '1rem' }}>
                <input
                  type="radio"
                  name="answer"
                  value={j}
                  checked={answers[currentQuestion] === j}
                  onChange={(e) => handleAnswer(currentQuestion, parseInt(e.target.value))}
                />
                <label style={{ marginLeft: '0.5rem', cursor: 'pointer' }}>{opt}</label>
              </div>
            ))}
          </div>
        )}
        {q.type === 'fill-in-blank' && (
          <div>
            <input
              type="text"
              value={answers[currentQuestion] || ''}
              onChange={(e) => handleAnswer(currentQuestion, e.target.value)}
              placeholder="Your answer..."
              style={{ width: '100%', padding: '0.75rem', fontSize: '1rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
        {currentQuestion > 0 && (
          <button onClick={prevQuestion} style={{ padding: '0.75rem 1.5rem', background: '#e5e7eb', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
            Previous
          </button>
        )}
        {currentQuestion < quiz.questions.length - 1 ? (
          <button onClick={nextQuestion} style={{ padding: '0.75rem 1.5rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
            Next
          </button>
        ) : (
          <button onClick={submitQuiz} style={{ padding: '0.75rem 1.5rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
}
