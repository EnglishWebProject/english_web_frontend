import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

export default function VocabularyTopic() {
  const { topic } = useParams();
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTerms();
  }, [topic]);

  const fetchTerms = async () => {
    try {
      const res = await fetch(`https://english-web-backend-chk7.onrender.com/api/vocabulary/topics/${topic}`);
      const data = await res.json();
      setTerms(data.terms || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const difficultyLabels = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };
  const difficultyColors = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444' };

  const filteredTerms = filter === 'all'
    ? terms
    : terms.filter(t => t.difficulty === parseInt(filter));

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <Link to="/vocabulary" style={{ marginRight: '1rem' }}>← All Topics</Link>
        <Link to="/dashboard" style={{ marginRight: '1rem' }}>Dashboard</Link>
      </nav>

      <div style={{ marginBottom: '1.5rem' }}>
        <h1>{topic.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</h1>
        <p style={{ color: '#666' }}>{terms.length} terms total</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            border: 'none',
            background: filter === 'all' ? '#2563eb' : '#e5e7eb',
            color: filter === 'all' ? 'white' : '#374151',
            cursor: 'pointer'
          }}
        >
          All
        </button>
        <button
          onClick={() => setFilter('1')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            border: 'none',
            background: filter === '1' ? difficultyColors[1] : '#e5e7eb',
            color: filter === '1' ? 'white' : '#374151',
            cursor: 'pointer'
          }}
        >
          Beginner
        </button>
        <button
          onClick={() => setFilter('2')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            border: 'none',
            background: filter === '2' ? difficultyColors[2] : '#e5e7eb',
            color: filter === '2' ? 'white' : '#374151',
            cursor: 'pointer'
          }}
        >
          Intermediate
        </button>
        <button
          onClick={() => setFilter('3')}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            border: 'none',
            background: filter === '3' ? difficultyColors[3] : '#e5e7eb',
            color: filter === '3' ? 'white' : '#374151',
            cursor: 'pointer'
          }}
        >
          Advanced
        </button>
      </div>

      {loading ? (
        <p>Loading terms...</p>
      ) : filteredTerms.length === 0 ? (
        <p style={{ color: '#666', textAlign: 'center', padding: '3rem' }}>
          No terms found for this filter.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {filteredTerms.map((term) => (
            <li
              key={term.term}
              style={{
                padding: '1.25rem',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                marginBottom: '1rem',
                background: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <strong style={{ fontSize: '1.25rem', color: '#111827' }}>{term.term}</strong>
                  <span
                    style={{
                      marginLeft: '0.75rem',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '12px',
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      background: difficultyColors[term.difficulty] + '20',
                      color: difficultyColors[term.difficulty]
                    }}
                  >
                    {difficultyLabels[term.difficulty]}
                  </span>
                </div>
              </div>
              <p style={{ margin: '0.5rem 0', color: '#374151', lineHeight: 1.6 }}>{term.definition}</p>
              {term.example && (
                <p style={{ margin: '0.5rem 0', color: '#6b7280', fontStyle: 'italic', fontSize: '0.95rem' }}>
                  "{term.example}"
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
