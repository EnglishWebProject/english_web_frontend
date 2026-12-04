import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  FileInput,
  Group,
  Modal,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { authenticatedFetch } from '../utils/authFetch';

function formatFileSize(fileSize) {
  if (fileSize < 1024) return `${fileSize} B`;
  if (fileSize < 1024 * 1024) return `${(fileSize / 1024).toFixed(1)} KB`;
  return `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileName(filePath) {
  return filePath?.split(/[\\/]/).pop() || 'Uploaded document';
}

function getExtractionLabel(status) {
  switch (status) {
    case 'completed':
      return { label: 'Text extracted', color: 'teal' };
    case 'empty':
      return { label: 'No text found', color: 'yellow' };
    case 'failed':
      return { label: 'Extraction failed', color: 'red' };
    default:
      return { label: 'Status unavailable', color: 'gray' };
  }
}

export default function Documents() {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [documents, setDocuments] = useState([]);
  const [majors, setMajors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [documentsError, setDocumentsError] = useState('');
  const [majorError, setMajorError] = useState('');
  const [search, setSearch] = useState('');
  const [majorFilter, setMajorFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [extractionFilter, setExtractionFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [editingDocument, setEditingDocument] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMajorId, setEditMajorId] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);
  const [busyDocumentId, setBusyDocumentId] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!currentUser?.token) {
        setDocumentsError('Please log in again to view your documents.');
        setLoadingDocuments(false);
        return;
      }

      setLoadingDocuments(true);
      setDocumentsError('');
      try {
        const res =         await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/documents', {
          headers: { Authorization: `Bearer ${currentUser.token}` },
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
  }, [currentUser?.token]);

  useEffect(() => {
    const fetchMajors = async () => {
      setMajorError('');
      try {
                const res = await fetch('https://english-web-backend-chk7.onrender.com/api/majors');
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load majors');
        }
        setMajors(data.majors || []);
      } catch (err) {
        console.error(err);
        setMajorError(err.message || 'Failed to load majors');
      }
    };

    fetchMajors();
  }, []);

  const handleOpenFile = async (doc) => {
    const fileWindow = window.open('about:blank', '_blank');
    if (!fileWindow) {
      setMessage('Allow pop-ups to open the document file.');
      return;
    }

    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com${doc.file_path}`, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to open document');
      }

      const fileUrl = URL.createObjectURL(await res.blob());
      fileWindow.location.href = fileUrl;
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60_000);
    } catch (err) {
      console.error(err);
      fileWindow.close();
      setMessage(err.message || 'Failed to open document');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title.trim() || !currentUser?.token) {
      setMessage(currentUser?.token ? 'Enter a title and select a file.' : 'Please log in again to upload documents.');
      return;
    }

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('major_id', currentUser.major_id || 1);
    formData.append('title', title.trim());

    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/documents', {
        method: 'POST',
        headers: { Authorization: `Bearer ${currentUser.token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setMessage(
        data.extractionStatus === 'completed'
          ? 'Document uploaded and text extracted.'
          : data.extractionStatus === 'empty'
            ? 'Document uploaded, but no readable text was found.'
            : 'Document uploaded, but text extraction failed.'
      );
      setTitle('');
      setFile(null);

            const documentsRes = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/documents', {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      const documentsData = await documentsRes.json();
      if (!documentsRes.ok) {
        throw new Error(documentsData.error || 'Document uploaded, but the list could not be refreshed');
      }
      setDocuments(documentsData.documents);
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const openEditDialog = (doc) => {
    setEditingDocument(doc);
    setEditTitle(doc.title);
    setEditMajorId(String(doc.major_id));
    setMessage('');
  };

  const handleSaveDetails = async (event) => {
    event.preventDefault();
    if (!editingDocument || !editTitle.trim() || !editMajorId) {
      setMessage('A title and major are required.');
      return;
    }

    setSavingDetails(true);
    setMessage('');
    try {
      const res =       await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/documents/${editingDocument.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentUser.token}`,
        },
        body: JSON.stringify({ title: editTitle.trim(), major_id: Number(editMajorId) }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update document details');
      }

      setDocuments((currentDocuments) => currentDocuments.map((doc) => (
        doc.id === editingDocument.id ? data.document : doc
      )));
      setEditingDocument(null);
      setMessage('Document details updated.');
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to update document details');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleDelete = async (doc) => {
    const confirmed = window.confirm(
      `Delete "${doc.title}"? Its linked flashcards will be kept as standalone cards.`
    );
    if (!confirmed) return;

    setBusyDocumentId(doc.id);
    setMessage('');
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/documents/${doc.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      const data = await res.json();
      if (!res.ok && !data.documentDeleted) {
        throw new Error(data.error || 'Failed to delete document');
      }

      setDocuments((currentDocuments) => currentDocuments.filter((item) => item.id !== doc.id));
      setMessage(res.ok ? data.message : data.error);
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Failed to delete document');
    } finally {
      setBusyDocumentId(null);
    }
  };

  const visibleDocuments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = documents.filter((doc) => {
      const matchesSearch = !normalizedSearch
        || doc.title.toLowerCase().includes(normalizedSearch)
        || getFileName(doc.file_path).toLowerCase().includes(normalizedSearch);
      const matchesMajor = !majorFilter || String(doc.major_id) === majorFilter;
      const extension = getFileName(doc.file_path).split('.').pop()?.toLowerCase();
      const matchesType = !typeFilter
        || (typeFilter === 'word' && ['doc', 'docx'].includes(extension))
        || (typeFilter === 'pdf' && extension === 'pdf')
        || (typeFilter === 'text' && extension === 'txt');
      const matchesExtraction = !extractionFilter || doc.extraction_status === extractionFilter;
      return matchesSearch && matchesMajor && matchesType && matchesExtraction;
    });

    return filtered.sort((first, second) => {
      if (sortBy === 'oldest') return new Date(first.created_at) - new Date(second.created_at);
      if (sortBy === 'title-asc') return first.title.localeCompare(second.title);
      if (sortBy === 'title-desc') return second.title.localeCompare(first.title);
      if (sortBy === 'size-desc') return Number(second.file_size) - Number(first.file_size);
      return new Date(second.created_at) - new Date(first.created_at);
    });
  }, [documents, search, majorFilter, typeFilter, extractionFilter, sortBy]);

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <div>
          <Title order={1} size="h2">Your documents</Title>
          <Text c="dimmed" mt={6}>Upload course material, extract key terms, and turn them into study cards.</Text>
        </div>

        {message && (
          <Alert color={/updated|deleted|uploaded|extracted|preserved/i.test(message) ? 'teal' : 'red'} variant="light">
            {message}
          </Alert>
        )}
        {documentsError && <Alert color="red" variant="light">{documentsError}</Alert>}
        {majorError && <Alert color="red" variant="light">{majorError}</Alert>}

        <Card withBorder radius="lg" padding="lg" shadow="xs">
          <Stack gap="md">
            <div>
              <Title order={2} size="h4">Upload a document</Title>
              <Text size="sm" c="dimmed" mt={4}>PDF, DOCX, DOC, or TXT · Up to 20 MB</Text>
            </div>
            <form onSubmit={handleSubmit}>
              <Stack gap="md">
                <TextInput
                  label="Document title"
                  placeholder="e.g. Data Structures lecture notes"
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <FileInput
                  label="Choose a file"
                  placeholder="Select a PDF, DOCX, DOC, or TXT file"
                  accept=".pdf,.docx,.doc,.txt"
                  value={file}
                  onChange={setFile}
                  clearable
                  required
                />
                <Group justify="flex-end">
                  <Button type="submit" loading={loading}>Upload document</Button>
                </Group>
              </Stack>
            </form>
          </Stack>
        </Card>

        <Stack gap="md">
          <Group justify="space-between" align="end" wrap="wrap">
            <div>
              <Title order={2} size="h3">Saved documents</Title>
              <Text size="sm" c="dimmed" mt={4}>
                Showing {visibleDocuments.length} of {documents.length} {documents.length === 1 ? 'document' : 'documents'}.
              </Text>
            </div>
          </Group>

          <Card withBorder radius="md" padding="md">
            <Stack gap="sm">
              <TextInput
                label="Search documents"
                placeholder="Search by title or file name"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
              />
              <Group grow align="end" wrap="wrap">
                <Select
                  label="Major"
                  placeholder="All majors"
                  data={majors.map((major) => ({ value: String(major.id), label: major.name }))}
                  value={majorFilter}
                  onChange={setMajorFilter}
                  clearable
                />
                <Select
                  label="File type"
                  placeholder="All file types"
                  data={[
                    { value: 'pdf', label: 'PDF' },
                    { value: 'word', label: 'Word documents' },
                    { value: 'text', label: 'Text files' },
                  ]}
                  value={typeFilter}
                  onChange={setTypeFilter}
                  clearable
                />
                <Select
                  label="Text extraction"
                  placeholder="Any status"
                  data={[
                    { value: 'completed', label: 'Text extracted' },
                    { value: 'empty', label: 'No text found' },
                    { value: 'failed', label: 'Extraction failed' },
                    { value: 'unknown', label: 'Status unavailable' },
                  ]}
                  value={extractionFilter}
                  onChange={setExtractionFilter}
                  clearable
                />
                <Select
                  label="Sort by"
                  data={[
                    { value: 'newest', label: 'Newest first' },
                    { value: 'oldest', label: 'Oldest first' },
                    { value: 'title-asc', label: 'Title A to Z' },
                    { value: 'title-desc', label: 'Title Z to A' },
                    { value: 'size-desc', label: 'Largest file' },
                  ]}
                  value={sortBy}
                  onChange={(value) => setSortBy(value || 'newest')}
                />
              </Group>
            </Stack>
          </Card>

          {loadingDocuments ? (
            <Stack gap="sm">
              <Skeleton height={120} radius="md" />
              <Skeleton height={120} radius="md" />
            </Stack>
          ) : documents.length === 0 ? (
            <Paper withBorder radius="lg" p="xl" ta="center">
              <Text fw={600}>No documents yet</Text>
              <Text size="sm" c="dimmed" mt={4}>Upload your first document to get started.</Text>
            </Paper>
          ) : visibleDocuments.length === 0 ? (
            <Paper withBorder radius="lg" p="xl" ta="center">
              <Text fw={600}>No matching documents</Text>
              <Text size="sm" c="dimmed" mt={4}>Try changing your search or filters.</Text>
            </Paper>
          ) : (
            <Stack gap="sm">
              {visibleDocuments.map((doc) => {
                const extraction = getExtractionLabel(doc.extraction_status);
                return (
                  <Card key={doc.id} withBorder radius="md" padding="md">
                    <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
                      <Stack gap={6}>
                        <Text fw={600}>{doc.title}</Text>
                        <Text size="sm" c="dimmed">
                          {getFileName(doc.file_path)} · {formatFileSize(Number(doc.file_size))}
                        </Text>
                        <Text size="sm" c="dimmed">
                          {doc.major_name || 'Major not set'} · Uploaded {new Date(doc.created_at).toLocaleDateString()}
                        </Text>
                        <Group gap="xs">
                          <Badge color={extraction.color} variant="light">{extraction.label}</Badge>
                          {doc.extraction_status === 'completed' && (
                            <Text size="xs" c="dimmed">
                              {doc.extracted_text?.length || 0} characters extracted
                            </Text>
                          )}
                        </Group>
                      </Stack>
                      <Group gap="xs">
                        <Button component={Link} to={`/documents/${doc.id}`} variant="light">
                          View details
                        </Button>
                        <Button type="button" variant="subtle" color="gray" onClick={() => handleOpenFile(doc)}>
                          Open file
                        </Button>
                        <Button type="button" variant="subtle" onClick={() => openEditDialog(doc)}>
                          Edit details
                        </Button>
                        <Button
                          type="button"
                          variant="light"
                          color="red"
                          onClick={() => handleDelete(doc)}
                          loading={busyDocumentId === doc.id}
                          disabled={busyDocumentId !== null && busyDocumentId !== doc.id}
                        >
                          Delete
                        </Button>
                      </Group>
                    </Group>
                  </Card>
                );
              })}
            </Stack>
          )}
        </Stack>
      </Stack>

      <Modal
        opened={Boolean(editingDocument)}
        onClose={() => setEditingDocument(null)}
        title="Edit document details"
        centered
      >
        <form onSubmit={handleSaveDetails}>
          <Stack>
            <TextInput
              label="Document title"
              maxLength={200}
              value={editTitle}
              onChange={(event) => setEditTitle(event.currentTarget.value)}
              required
            />
            <Select
              label="Major"
              data={majors.map((major) => ({ value: String(major.id), label: major.name }))}
              value={editMajorId}
              onChange={setEditMajorId}
              error={majorError || undefined}
              required
            />
            <Group justify="flex-end">
              <Button type="button" variant="subtle" onClick={() => setEditingDocument(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={savingDetails}>Save changes</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Container>
  );
}
