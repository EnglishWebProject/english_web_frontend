import { Link, useParams, useLocation } from 'react-router-dom';

function formatAnswer(answer, question) {
  if (question?.type === 'multiple-choice' && Number.isInteger(answer)) {
    return question.options?.[answer] ?? String.fromCharCode(65 + answer);
  }
  if (Number.isInteger(answer) && answer >= 0 && answer < 26) {
    return String.fromCharCode(65 + answer);
  }
  return answer === '' || answer == null ? '(no answer)' : answer;
}

export default function QuizResults() {
  const { attemptId } = useParams();
  const location = useLocation();
  const { quizId, score, correct, total, gradedAnswers, quizTitle } = location.state || {};

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <Link to={`/quizzes/${quizId || attemptId}`}>← Back to Quiz</Link>
        <Link to="/dashboard" style={{ marginLeft: '1rem' }}>Dashboard</Link>
      </nav>

      <h1>Quiz Results</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>{quizTitle || 'Quiz'}</p>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2rem', background: '#fff', marginBottom: '2rem' }}>
        <div style={{ fontSize: '3rem', fontWeight: 'bold', color: score >= 70 ? '#10b981' : '#ef4444' }}>
          {score}%
        </div>
        <p style={{ marginTop: '0.5rem', color: '#666' }}>
          {correct} out of {total} correct
        </p>
        <div style={{ marginTop: '1rem', height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${score}%`,
              background: score >= 70 ? '#10b981' : '#ef4444',
              transition: 'width 0.5s ease',
            }}
          ></div>
        </div>
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Answer Review</h2>
      {gradedAnswers && gradedAnswers.length > 0 ? (
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
          {gradedAnswers.map((ans, i) => (
            <div key={i} style={{ padding: '1.5rem', borderBottom: i < gradedAnswers.length - 1 ? '1px solid #f3f4f6' : 'none', background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>{i + 1}.</span>
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: ans.is_correct ? '#10b981' : '#ef4444',
                    background: ans.is_correct ? '#ecfdf5' : '#fef2f2',
                  }}
                >
                  {ans.is_correct ? 'Correct' : 'Incorrect'}
                </span>
              </div>
              <p style={{ margin: '0 0 0.75rem', color: '#374151' }}>{ans.question_text || 'Question ' + (i + 1)}</p>
              {!ans.is_correct && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Your answer:</p>
                  <p style={{ color: '#ef4444', fontWeight: 500 }}>
                    {formatAnswer(ans.answer, ans)}
                  </p>
                </div>
              )}
              <div style={{ marginBottom: '0.5rem' }}>
                <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Correct answer:</p>
                <p style={{ color: '#10b981', fontWeight: 600 }}>{formatAnswer(ans.correct_answer, ans)}</p>
              </div>
              {ans.explanation && (
                <div style={{ marginTop: '0.5rem' }}>
                  <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Explanation:</p>
                  <p style={{ color: '#374151', fontSize: '0.9rem' }}>{ans.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No answer details available.</p>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link to="/dashboard" style={{ padding: '0.75rem 1.5rem', background: '#2563eb', color: 'white', borderRadius: '8px', textDecoration: 'none' }}>
          Back to Dashboard
        </Link>
        <Link to="/quizzes" style={{ padding: '0.75rem 1.5rem', background: '#e5e7eb', borderRadius: '8px', textDecoration: 'none', color: '#111827' }}>
          Browse Quizzes
        </Link>
      </div>
    </div>
  );
}
