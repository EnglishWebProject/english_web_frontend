import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, Card, Container, Group, SimpleGrid, Skeleton, Stack, Text, ThemeIcon, Title } from '@mantine/core';

export default function VocabularyTopics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const res = await fetch('https://english-web-backend-chk7.onrender.com/api/vocabulary/topics');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load vocabulary topics');
      }
      setTopics(data.topics || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load vocabulary topics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between" align="end" wrap="wrap">
          <div>
            <Badge variant="light" mb="sm">Computer Science</Badge>
            <Title order={1} size="h2">Vocabulary modules</Title>
            <Text c="dimmed" mt={6}>Choose a topic and build your technical English, one term at a time.</Text>
          </div>
          <Button component={Link} to="/dashboard" variant="subtle">Back to dashboard</Button>
        </Group>

        {error && <Alert color="red" variant="light">{error}</Alert>}

        {loading ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} height={156} radius="lg" />)}
          </SimpleGrid>
        ) : topics.length === 0 ? (
          !error && (
            <Card withBorder radius="lg" padding="xl" ta="center">
              <Text fw={600}>No vocabulary topics available</Text>
              <Text size="sm" c="dimmed" mt={4}>Please check back later.</Text>
            </Card>
          )
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {topics.map((topic) => (
              <Card
                key={topic.id}
                component={Link}
                to={`/vocabulary/${topic.id}`}
                withBorder
                radius="lg"
                padding="lg"
                shadow="xs"
              >
                <Stack gap="md">
                  <ThemeIcon size={44} radius="md" variant="light">
                    <Text fw={800}>Aa</Text>
                  </ThemeIcon>
                  <Group justify="space-between" align="start" wrap="nowrap">
                    <div>
                      <Text fw={700}>{topic.name}</Text>
                      <Text size="sm" c="dimmed" mt={4}>
                        {topic.termCount} {topic.termCount === 1 ? 'term' : 'terms'}
                      </Text>
                    </div>
                    <Text size="lg" c="indigo" aria-hidden="true">→</Text>
                  </Group>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  );
}
