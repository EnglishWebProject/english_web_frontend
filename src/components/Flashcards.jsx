import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Group, Text } from '@mantine/core';
import { authenticatedFetch } from '../utils/authFetch';

export default function Flashcards() {
  const [documents, setDocuments] = useState([]);
  const [documentId, setDocumentId] = useState('');
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [message, setMessage] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [documentsError, setDocumentsError] = useState('');
  const [viewFlashcards, setViewFlashcards] = useState(false);
  const [editingFlashcardId, setEditingFlashcardId] = useState(null);
  const [editForm, setEditForm] = useState({ term: '', definition: '', example: '' });
  const [busyFlashcardId, setBusyFlashcardId] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const token = currentUser?.token;

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!token) {
        setDocuments([]);
        setDocumentsError('Please log in again to view your documents.');
        setLoadingDocuments(false);
        return;
      }

      setLoadingDocuments(true);
      setDocumentsError('');
      try {
        const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/documents', {
          headers: { Authorization: `Bearer ${token}` },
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
        console.error(err);
        setDocumentsError(err.message || 'Failed to load documents');
      } finally {
        setLoadingDocuments(false);
      }
    };

    fetchDocuments();
  }, [token]);

  const loadFlashcards = async (selectedDocumentId = documentId) => {
    setLoading(true);
    try {
      const endpoint = selectedDocumentId
        ? `https://english-web-backend-chk7.onrender.com/api/flashcards/${selectedDocumentId}`
        : 'https://english-web-backend-chk7.onrender.com/api/flashcards';
      const res = await authenticatedFetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load flashcards');
      }
      if (!Array.isArray(data.flashcards)) {
        throw new Error('The flashcards service returned an invalid response');
      }
      setFlashcards(data.flashcards);
    } catch (err) {
      console.error(err);
      setFlashcards([]);
      setMessage(err.message || 'Failed to load flashcards');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentChange = (event) => {
    setDocumentId(event.target.value);
    setFlashcards([]);
    setMessage('');
  };

  const handleViewFlashcards = async () => {
    setViewFlashcards(true);
    await loadFlashcards(documentId);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!term.trim() || !definition.trim() || !token) {
      setMessage(token ? 'Term and definition are required.' : 'Please log in again to create flashcards.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/flashcards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          document_id: documentId ? Number(documentId) : null,
          term: term.trim(),
          definition: definition.trim(),
          example: example.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Flashcard created!');
        setTerm('');
        setDefinition('');
        setExample('');
        await loadFlashcards(documentId);
      } else {
        setMessage(data.error || 'Failed to create flashcard');
      }
    } catch (err) {
      setMessage('Server error');
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (flashcard) => {
    setEditingFlashcardId(flashcard.id);
    setEditForm({
      term: flashcard.term,
      definition: flashcard.definition,
      example: flashcard.example || '',
    });
    setMessage('');
  };

  const handleUpdate = async (flashcardId) => {
    if (!editForm.term.trim() || !editForm.definition.trim()) {
      setMessage('Term and definition are required.');
      return;
    }

    setBusyFlashcardId(flashcardId);
    setMessage('');
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/flashcards/${flashcardId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          term: editForm.term.trim(),
          definition: editForm.definition.trim(),
          example: editForm.example.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update flashcard');
      }

      setFlashcards((cards) => cards.map((card) => (
        card.id === flashcardId ? data.flashcard : card
      )));
      setEditingFlashcardId(null);
      setMessage('Flashcard updated!');
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to update flashcard');
    } finally {
      setBusyFlashcardId(null);
    }
  };

  const handleDelete = async (flashcardId) => {
    if (!window.confirm('Delete this flashcard?')) return;

    setBusyFlashcardId(flashcardId);
    setMessage('');
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/flashcards/${flashcardId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete flashcard');
      }

      setFlashcards((cards) => cards.filter((card) => card.id !== flashcardId));
      setEditingFlashcardId(null);
      setMessage('Flashcard deleted!');
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to delete flashcard');
    } finally {
      setBusyFlashcardId(null);
    }
  };

  const selectedDocument = documents.find((doc) => String(doc.id) === documentId);
  const isSuccessMessage = /^Flashcard (created|updated|deleted)!$/.test(message);
  const messageColor = isSuccessMessage ? 'green' : 'red';

  return (
    <div style={{ padding: '2rem', maxWidth: '700px', margin: '0 auto' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <Link to="/documents" style={{ marginRight: '1rem' }}>Back to Documents</Link>
      </nav>

      <Card withBorder radius="md" padding="md" mb="xl">
        <Group justify="space-between" align="center" wrap="wrap">
          <div>
            <Text fw={600}>Ready to review?</Text>
            <Text size="sm" c="dimmed">Practice due flashcards and track your progress.</Text>
          </div>
          <Button component={Link} to="/flashcards/review">Start review</Button>
        </Group>
      </Card>

      {!viewFlashcards ? (
        <>
          <h2>Create Flashcard</h2>
          {message && <p role="status" style={{ color: messageColor, marginBottom: '1rem' }}>{message}</p>}
          <form onSubmit={handleCreate}>
            <select
              aria-label="Source document (optional)"
              value={documentId}
              onChange={handleDocumentChange}
              disabled={loadingDocuments}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
            >
              <option value="">Standalone flashcard (no document)</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.title} (#{doc.id})
                </option>
              ))}
            </select>
            <p style={{ fontSize: '0.875rem', color: '#666', margin: '0 0 0.75rem' }}>
              Linking a document is optional. Leave this blank for a standalone flashcard.
            </p>
            {documentsError && (
              <p role="alert" style={{ color: 'red', margin: '0 0 0.75rem' }}>{documentsError}</p>
            )}
            <input
              placeholder="Term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              required
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
            />
            <input
              placeholder="Definition"
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
              required
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
            />
            <input
              placeholder="Example sentence"
              value={example}
              onChange={(e) => setExample(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '0.7rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Creating...' : 'Create Flashcard'}
            </button>
          </form>
          <p style={{ marginTop: '1rem' }}>
            Already have flashcards?{' '}
            <button
              type="button"
              onClick={handleViewFlashcards}
              style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}
            >
              View flashcards
            </button>
          </p>
        </>
      ) : (
        <>
          <h2>{selectedDocument ? `Flashcards for ${selectedDocument.title}` : 'All flashcards'}</h2>
          {message && <p role="status" style={{ color: messageColor, marginBottom: '1rem' }}>{message}</p>}
          {loading ? (
            <p>Loading...</p>
          ) : flashcards.length === 0 ? (
            <p>No flashcards yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {flashcards.map((fc) => (
                <li key={fc.id} style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px', marginBottom: '0.75rem' }}>
                  {editingFlashcardId === fc.id ? (
                    <div>
                      <input
                        aria-label="Edit term"
                        value={editForm.term}
                        onChange={(e) => setEditForm({ ...editForm, term: e.target.value })}
                        style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
                      />
                      <textarea
                        aria-label="Edit definition"
                        value={editForm.definition}
                        onChange={(e) => setEditForm({ ...editForm, definition: e.target.value })}
                        style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
                      />
                      <input
                        aria-label="Edit example sentence"
                        value={editForm.example}
                        onChange={(e) => setEditForm({ ...editForm, example: e.target.value })}
                        style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', boxSizing: 'border-box' }}
                      />
                      <button type="button" onClick={() => handleUpdate(fc.id)} disabled={busyFlashcardId === fc.id}>
                        {busyFlashcardId === fc.id ? 'Saving...' : 'Save'}
                      </button>
                      <button type="button" onClick={() => setEditingFlashcardId(null)} disabled={busyFlashcardId === fc.id} style={{ marginLeft: '0.5rem' }}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <strong style={{ fontSize: '1.1rem' }}>{fc.term}</strong>
                      <p style={{ fontSize: '0.85rem', color: '#666', margin: '0.25rem 0' }}>
                        Source: {fc.document_title || 'Standalone'}
                      </p>
                      <p style={{ margin: '0.5rem 0' }}>{fc.definition}</p>
                      {fc.example && <p style={{ fontSize: '0.9rem', color: '#666', margin: '0.25rem 0' }}>"{fc.example}"</p>}
                      <button type="button" onClick={() => startEditing(fc)} disabled={busyFlashcardId === fc.id} style={{ marginTop: '0.5rem' }}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(fc.id)} disabled={busyFlashcardId === fc.id} style={{ marginLeft: '0.5rem' }}>
                        Delete
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => setViewFlashcards(false)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', marginTop: '1rem' }}>
            Create another
          </button>
          <button type="button" onClick={() => loadFlashcards(documentId)} style={{ marginLeft: '1rem', background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}>
            Refresh
          </button>
        </>
      )}
    </div>
  );
}
