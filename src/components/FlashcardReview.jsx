import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  Group,
  Paper,
  Progress,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { authenticatedFetch } from '../utils/authFetch';

export default function FlashcardReview() {
  const [card, setCard] = useState(null);
  const [dueCount, setDueCount] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [sessionReviewed, setSessionReviewed] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const token = currentUser?.token;

  const loadNextCard = useCallback(async () => {
    if (!token) {
      setError('Please log in again to review flashcards.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/flashcards/review/next', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load due flashcards');
      }

      setCard(data.card);
      setDueCount(data.due_count);
      setRevealed(false);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load due flashcards');
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadHistory = useCallback(async () => {
    if (!token) {
      setHistoryError('Please log in again to view review history.');
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);
    setHistoryError('');
    try {
      const res = await authenticatedFetch('https://english-web-backend-chk7.onrender.com/api/flashcards/review/history?limit=10', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load review history');
      }
      setHistory(data.reviews);
    } catch (err) {
      console.error(err);
      setHistoryError(err.message || 'Failed to load review history');
    } finally {
      setHistoryLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadNextCard();
    loadHistory();
  }, [loadNextCard, loadHistory]);

  const submitRating = async (rating) => {
    if (!card || !token) return;

    setSaving(true);
    setError('');
    try {
      const res = await authenticatedFetch(`https://english-web-backend-chk7.onrender.com/api/flashcards/${card.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save your review');
      }

      setSessionReviewed((count) => count + 1);
      setHistory((reviews) => [data.review, ...reviews].slice(0, 10));
      await loadNextCard();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save your review');
    } finally {
      setSaving(false);
    }
  };

  const sessionTotal = sessionReviewed + dueCount;
  const progress = sessionTotal === 0 ? 0 : (sessionReviewed / sessionTotal) * 100;

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Group justify="space-between" align="center" wrap="wrap">
          <div>
            <Title order={1} size="h2">Flashcard review</Title>
            <Text c="dimmed" mt={6}>Review what is due and build a steady study habit.</Text>
          </div>
          <Button component={Link} to="/flashcards" variant="subtle">Manage flashcards</Button>
        </Group>

        <Paper withBorder radius="md" p="md" bg="white">
          <Text size="sm">
            <Text component="span" fw={600}>Again</Text> brings a card back in 10 minutes.{' '}
            <Text component="span" fw={600}>Got it</Text> schedules it for tomorrow, then doubles the interval up to 30 days.
          </Text>
        </Paper>

        {error && <Alert color="red" variant="light">{error}</Alert>}

        {loading ? (
          <Skeleton height={330} radius="lg" />
        ) : card ? (
          <Card withBorder radius="lg" padding={{ base: 'lg', sm: 'xl' }} shadow="xs">
            <Stack gap="lg">
              <Group justify="space-between" align="center">
                <Badge variant="light">{card.document_title || 'Standalone'}</Badge>
                <Text size="sm" c="dimmed">{dueCount} {dueCount === 1 ? 'card' : 'cards'} due</Text>
              </Group>

              <Progress value={progress} size="sm" radius="xl" aria-label="Review session progress" />

              <Paper radius="md" p={{ base: 'lg', sm: 'xl' }} bg="gray.0" mih={190}>
                <Stack justify="center" mih={150}>
                  <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                    {revealed ? 'Definition' : 'Term'}
                  </Text>
                  {revealed ? (
                    <>
                      <Title order={2} size="h3">{card.definition}</Title>
                      {card.example && <Text c="dimmed" fs="italic">{card.example}</Text>}
                    </>
                  ) : (
                    <Title order={2} size="h2" ta="center">{card.term}</Title>
                  )}
                </Stack>
              </Paper>

              {!revealed ? (
                <Button size="md" onClick={() => setRevealed(true)}>Show answer</Button>
              ) : (
                <Group grow>
                  <Button
                    variant="light"
                    color="orange"
                    onClick={() => submitRating('again')}
                    loading={saving}
                  >
                    Again · 10 min
                  </Button>
                  <Button
                    onClick={() => submitRating('got_it')}
                    loading={saving}
                  >
                    Got it
                  </Button>
                </Group>
              )}
            </Stack>
          </Card>
        ) : (
          <Card withBorder radius="lg" padding="xl" ta="center">
            <Stack align="center" gap="sm">
              <Badge color="teal" variant="light" size="lg">All caught up</Badge>
              <Title order={2} size="h3">No flashcards due right now</Title>
              <Text c="dimmed">
                {sessionReviewed
                  ? `You reviewed ${sessionReviewed} ${sessionReviewed === 1 ? 'card' : 'cards'} this session.`
                  : 'New cards are ready as soon as you add them.'}
              </Text>
              <Button component={Link} to="/flashcards" variant="light" mt="sm">
                Manage flashcards
              </Button>
            </Stack>
          </Card>
        )}

        <Stack gap="sm">
          <div>
            <Title order={2} size="h4">Recent review history</Title>
            <Text size="sm" c="dimmed" mt={4}>Your last ten saved review decisions.</Text>
          </div>

          {historyError && <Alert color="red" variant="light">{historyError}</Alert>}
          {historyLoading ? (
            <Skeleton height={90} radius="md" />
          ) : history.length === 0 ? (
            !historyError && (
              <Paper withBorder radius="md" p="lg" bg="white">
                <Text size="sm" c="dimmed">Your completed reviews will appear here.</Text>
              </Paper>
            )
          ) : (
            <Stack gap="xs">
              {history.map((review) => (
                <Paper key={review.id} withBorder radius="md" p="sm" bg="white">
                  <Group justify="space-between" align="center" wrap="wrap">
                    <div>
                      <Text fw={600}>{review.term}</Text>
                      <Text size="xs" c="dimmed">{new Date(review.reviewed_at).toLocaleString()}</Text>
                    </div>
                    <Group gap="xs">
                      <Badge color={review.rating === 'again' ? 'orange' : 'teal'} variant="light">
                        {review.rating === 'again' ? 'Again' : 'Got it'}
                      </Badge>
                      <Text size="sm" c="dimmed">
                        {review.interval_days_after === 0
                          ? 'Due in 10 min'
                          : `Next in ${review.interval_days_after} ${review.interval_days_after === 1 ? 'day' : 'days'}`}
                      </Text>
                    </Group>
                  </Group>
                </Paper>
              ))}
            </Stack>
          )}
        </Stack>
      </Stack>
    </Container>
  );
}
