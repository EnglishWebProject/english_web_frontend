import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Alert, Text } from '@mantine/core';
import { authenticatedFetch } from '../utils/authFetch';

function extractPotentialTerms(text) {
  if (!text) return [];
  const terms = new Set();
  const capitalizedMatches = text.match(/\b[A-Z][a-z]+(?:[-\s][A-Z][a-z]+)*\b/g) || [];
  capitalizedMatches.forEach(m => terms.add(m));
  const camelCaseMatches = text.match(/\b[a-z]+(?:[A-Z][a-z]+)+\b/g) || [];
  camelCaseMatches.forEach(m => terms.add(m));
  const techMatches = text.match(/\b[a-z]+(?:[-_][a-z]+)+\b/g) || [];
  techMatches.forEach(m => terms.add(m));
  return Array.from(terms).filter(t => t.length >= 3 && t.length <= 40 && /[a-zA-Z]/.test(t)).slice(0, 30);
}

export default function DocumentDetail() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [potentialTerms, setPotentialTerms] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState({});
  const [termDefinitions, setTermDefinitions] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [fullTextLoaded, setFullTextLoaded] = useState(false);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/documents/${id}`, {
        headers: { Authorization: `Bearer ${currentUser?.token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load document');
      }
      if (data.document) {
        setDoc(data.document);
        setExtractedText(data.document.extracted_text || '');
      }
    } catch (err) {
      console.error(err);
      setLoadError(err.message || 'Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const fetchFullText = async () => {
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/documents/${id}/extracted-text`, {
        headers: { Authorization: `Bearer ${currentUser?.token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load extracted text');
      }
      if (typeof data.extractedText === 'string') {
        setExtractedText(data.extractedText);
        setFullTextLoaded(true);
      }
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to load extracted text');
    }
  };

  const handleTermSelect = (term, checked) => {
    setSelectedTerms(prev => ({ ...prev, [term]: checked }));
    if (checked && !termDefinitions[term]) {
      setTermDefinitions(prev => ({ ...prev, [term]: { definition: '', example: '' } }));
    }
  };

  const handleDefinitionChange = (term, field, value) => {
    setTermDefinitions(prev => ({
      ...prev,
      [term]: { ...prev[term], [field]: value }
    }));
  };

  const handleCreateFlashcards = async () => {
    const termsToCreate = Object.entries(selectedTerms)
      .filter(([_, checked]) => checked)
      .map(([term]) => ({ term, ...termDefinitions[term] }));

    if (termsToCreate.length === 0) {
      setMessage('Please select at least one term');
      return;
    }

    const invalid = termsToCreate.filter(t => !t.definition?.trim());
    if (invalid.length > 0) {
      setMessage('Please provide definitions for all selected terms');
      return;
    }

    setCreating(true);
    setMessage('');
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/documents/${id}/flashcards/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser?.token}`,
        },
        body: JSON.stringify({ terms: termsToCreate }),
      });
      const data = await res.json();
      if (res.ok) {
        const noun = data.count === 1 ? 'flashcard' : 'flashcards';
        setMessage(`Created ${data.count} ${noun}!`);
        setSelectedTerms({});
        setTermDefinitions({});
      } else {
        setMessage(data.error || 'Failed to create flashcards');
      }
    } catch (err) {
      console.error(err);
      setMessage('Server error');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (!doc) {
    return (
      <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
        <Alert color="red" variant="light">{loadError || 'Document not found'}</Alert>
        <Link to="/documents" style={{ display: 'inline-block', marginTop: '1rem' }}>Back to Documents</Link>
      </div>
    );
  }

  const termsToShow = potentialTerms.length > 0 ? potentialTerms :
    (extractedText ? extractPotentialTerms(extractedText) : []);
  const extractionMessage = {
    completed: {
      color: 'teal',
      title: 'Text extraction completed',
      description: `Extracted ${extractedText.length.toLocaleString()} characters. Review the text and select terms to create flashcards.`,
    },
    empty: {
      color: 'yellow',
      title: 'No readable text was found',
      description: 'The file uploaded, but it contains no extractable text. Scanned pages or image-only PDFs may need OCR before their text can be used here.',
    },
    failed: {
      color: 'red',
      title: 'Text extraction failed',
      description: 'The file is saved, but its text could not be extracted. Try opening the file to check it, then upload a readable copy.',
    },
    unknown: {
      color: 'gray',
      title: 'Extraction status unavailable',
      description: 'This document was uploaded before extraction status was tracked. Text may still be available below.',
    },
  }[doc.extraction_status] || {
    color: 'gray',
    title: 'Extraction status unavailable',
    description: 'Text extraction status could not be determined for this document.',
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Link to="/documents" style={{ color: '#2563eb', textDecoration: 'none' }}>← Back to Documents</Link>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{doc.title}</h2>
          <Text size="sm" c="dimmed">{doc.major_name}</Text>
        </div>
      </nav>

      <Alert color={extractionMessage.color} title={extractionMessage.title} variant="light" mb="lg">
        {extractionMessage.description}
      </Alert>

      {message && <Alert color="red" variant="light" mb="lg">{message}</Alert>}

      <div className="document-detail-grid">
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
            <h3 style={{ margin: 0 }}>Extracted Text Preview</h3>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: '#666' }}>
              {extractedText ? `${extractedText.length.toLocaleString()} characters` : 'Text unavailable'}
            </p>
          </div>
          <div style={{ padding: '1rem', maxHeight: '500px', overflow: 'auto', background: '#fff', fontFamily: 'monospace', fontSize: '0.875rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {extractedText ? (
              <>
                {extractedText.substring(0, fullTextLoaded ? extractedText.length : 5000)}
                {!fullTextLoaded && extractedText.length > 5000 && (
                  <>
                    {'...'}
                    <button onClick={fetchFullText} style={{ color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer', padding: '1rem' }}>
                      Load full extracted text
                    </button>
                  </>
                )}
              </>
            ) : (
              <Text c="dimmed" ff="sans-serif">
                {doc.extraction_status === 'failed'
                  ? 'There is no extracted text to preview because extraction failed.'
                  : doc.extraction_status === 'empty'
                    ? 'Extraction completed, but no readable text was found in this file.'
                    : 'No extracted text is available for preview.'}
              </Text>
            )}
          </div>
        </div>

        <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
            <h3 style={{ margin: 0 }}>Create Flashcards from Terms</h3>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: '#666' }}>
              Select terms found in the document, add definitions, then create flashcards
            </p>
          </div>

          <div style={{ padding: '1rem', flex: 1, overflow: 'auto' }}>
            {termsToShow.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
                {doc.extraction_status === 'failed'
                  ? 'Terms cannot be suggested because text extraction failed. Check the file and upload a readable copy.'
                  : doc.extraction_status === 'empty'
                    ? 'No terms can be suggested because no readable text was found. Scanned or image-only files need OCR first.'
                    : 'No potential terms detected in the extracted text.'}
              </p>
            ) : (
              <div>
                <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#666' }}>
                  {termsToShow.length} potential terms found
                </div>
                {termsToShow.map((term) => {
                  return (
                    <div
                      key={term}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.75rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        marginBottom: '0.5rem',
                        background: selectedTerms[term] ? '#eff6ff' : '#fff',
                        transition: 'background 0.2s'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTerms[term] || false}
                        onChange={(e) => handleTermSelect(term, e.target.checked)}
                        style={{ marginRight: '0.75rem', width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                      <span style={{ fontWeight: 500, color: '#111827', flex: 1 }}>{term}</span>
                    </div>
                  );
                })}

                {Object.keys(selectedTerms).filter(t => selectedTerms[t]).length > 0 && (
                  <div style={{ marginTop: '1.5rem', borderTop: '1px solid #e5e7eb', paddingTop: '1rem' }}>
                    <h4 style={{ margin: '0 0 1rem' }}>Add Definitions</h4>
                    {Object.entries(selectedTerms)
                      .filter(([_, checked]) => checked)
                      .map(([term]) => (
                        <div key={term} style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
                          <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: '#2563eb' }}>{term}</div>
                          <input
                            placeholder="Definition (required)"
                            value={termDefinitions[term]?.definition || ''}
                            onChange={(e) => handleDefinitionChange(term, 'definition', e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          />
                          <input
                            placeholder="Example sentence"
                            value={termDefinitions[term]?.example || ''}
                            onChange={(e) => handleDefinitionChange(term, 'example', e.target.value)}
                            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: '4px' }}
                          />
                        </div>
                      ))}
                  </div>
                )}

                {Object.keys(selectedTerms).filter(t => selectedTerms[t]).length > 0 && (
                  <button
                    onClick={handleCreateFlashcards}
                    disabled={creating}
                    style={{
                      marginTop: '1rem',
                      width: '100%',
                      padding: '0.75rem',
                      background: '#2563eb',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: 500,
                      cursor: creating ? 'not-allowed' : 'pointer',
                      opacity: creating ? 0.7 : 1
                    }}
                  >
                    {creating ? 'Creating Flashcards...' : `Create ${Object.values(selectedTerms).filter(Boolean).length} Flashcard(s)`}
                  </button>
                )}
              </div>
            )}
          </div>

          {message && (
            <div style={{ padding: '1rem', background: message.includes('Created') ? '#ecfdf5' : '#fef2f2', borderTop: '1px solid #e5e7eb', color: message.includes('Created') ? '#065f46' : '#991b1b' }}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
