import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, Card, Container, Group, SimpleGrid, Skeleton, Stack, Text, ThemeIcon, Title } from '@mantine/core';

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      const res = await fetch('https://english-web-backend-chk7.onrender.com/api/quizzes?published_only=true');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load quizzes');
      }
      setQuizzes(data.quizzes || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between" align="end" wrap="wrap">
          <div>
            <Badge variant="light" mb="sm">Practice</Badge>
            <Title order={1} size="h2">Available quizzes</Title>
            <Text c="dimmed" mt={6}>Choose a quiz to review the details and begin.</Text>
          </div>
          <Group>
            <Button component={Link} to="/dashboard" variant="subtle" color="gray">Dashboard</Button>
            <Button component={Link} to="/quizzes/new">Create quiz</Button>
          </Group>
        </Group>

        {error && <Alert color="red" variant="light">{error}</Alert>}

        {loading ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} height={220} radius="lg" />)}
          </SimpleGrid>
        ) : quizzes.length === 0 ? (
          !error && (
            <Card withBorder radius="lg" padding="xl" ta="center">
              <ThemeIcon size={52} radius="xl" variant="light" mx="auto" mb="md">
                <Text fw={800} size="xl">?</Text>
              </ThemeIcon>
              <Text fw={600}>No quizzes available yet</Text>
              <Text size="sm" c="dimmed" mt={4} mb="md">Create one from your vocabulary or document flashcards.</Text>
              <Button component={Link} to="/quizzes/new">Create your first quiz</Button>
            </Card>
          )
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {quizzes.map((quiz) => (
              <Card
                key={quiz.id}
                withBorder
                radius="lg"
                padding="lg"
                shadow="xs"
                style={{ height: '100%' }}
              >
                <Stack h="100%" gap="md">
                  <Group justify="space-between" align="start">
                    <ThemeIcon size={44} radius="md" variant="light">
                      <Text fw={800}>Q</Text>
                    </ThemeIcon>
                    <Badge variant="light" color="teal">Ready</Badge>
                  </Group>
                  <div>
                    <Title order={3} size="h4" lineClamp={2}>{quiz.title}</Title>
                    <Text size="sm" c="dimmed" mt="xs">
                      {quiz.question_count} questions · {quiz.time_limit_min ? `${quiz.time_limit_min} min` : 'No time limit'}
                    </Text>
                  </div>
                  <Button component={Link} to={`/quizzes/${quiz.id}`} variant="light" fullWidth mt="auto">
                    View details
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  );
}
