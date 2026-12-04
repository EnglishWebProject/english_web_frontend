import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Badge, Button, Card, Container, Group, Paper, SimpleGrid, Skeleton, Stack, Text, ThemeIcon, Title } from '@mantine/core';

export default function QuizDetail() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadQuiz();
  }, [id]);

  const loadQuiz = async () => {
    try {
      const res = await fetch(`https://english-web-backend-chk7.onrender.com/api/quizzes/${id}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load quiz');
      }
      setQuiz(data.quiz);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container size="md" py="xl">
        <Stack gap="md">
          <Skeleton height={36} width="55%" />
          <Skeleton height={20} width="40%" />
          <Skeleton height={220} radius="lg" />
        </Stack>
      </Container>
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Button component={Link} to="/quizzes" variant="subtle" w="fit-content" px={0}>
          ← Back to quizzes
        </Button>

        {error ? (
          <Alert color="red" variant="light" title="Unable to load quiz">{error}</Alert>
        ) : !quiz ? (
          <Alert color="yellow" variant="light" title="Quiz not found">This quiz may have been removed or is no longer available.</Alert>
        ) : (
          <>
            <div>
              <Badge variant="light" mb="sm">{quiz.major_name}</Badge>
              <Title order={1} size="h2">{quiz.title}</Title>
              <Text c="dimmed" mt={6}>Created by {quiz.creator_name}</Text>
            </div>

            <Card withBorder radius="lg" padding={{ base: 'lg', sm: 'xl' }} shadow="xs">
              <Stack gap="lg">
                <Group gap="sm">
                  <ThemeIcon size={48} radius="md" variant="light">
                    <Text fw={800} size="lg">Q</Text>
                  </ThemeIcon>
                  <div>
                    <Title order={2} size="h4">Ready when you are</Title>
                    <Text size="sm" c="dimmed">Questions stay hidden until you start.</Text>
                  </div>
                </Group>

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                  <Paper withBorder radius="md" p="md">
                    <Text size="sm" c="dimmed">Questions</Text>
                    <Text fw={700} size="lg">{quiz.question_count}</Text>
                  </Paper>
                  <Paper withBorder radius="md" p="md">
                    <Text size="sm" c="dimmed">Time limit</Text>
                    <Text fw={700} size="lg">{quiz.time_limit_min ? `${quiz.time_limit_min} min` : 'No limit'}</Text>
                  </Paper>
                </SimpleGrid>

                <Text size="sm" c="dimmed">
                  Your score and answer review will be available after you submit the quiz.
                </Text>
                <Group justify="flex-end">
                  <Button component={Link} to={`/quizzes/${id}/take`} size="md">
                    Start quiz
                  </Button>
                </Group>
              </Stack>
            </Card>
          </>
        )}
      </Stack>
    </Container>
  );
}
