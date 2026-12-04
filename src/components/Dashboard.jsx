import { Link } from 'react-router-dom';
import { Badge, Card, Container, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core';

export default function Dashboard() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const majors = {
    1: 'Computer Science',
    2: 'Graphic & Digital Design',
    3: 'Business Management',
  };
  const majorName = majors[currentUser?.major_id] || 'Major-focused English';
  const features = [
    { to: '/vocabulary', icon: 'Aa', color: 'indigo', title: 'CS Vocabulary', description: 'Build your technical vocabulary, one topic at a time.' },
    { to: '/documents', icon: '↥', color: 'teal', title: 'Documents', description: 'Explore course material and turn it into study content.' },
    { to: '/flashcards', icon: '▤', color: 'violet', title: 'Flashcards', description: 'Review important concepts at your own pace.' },
    { to: '/quizzes', icon: '?', color: 'orange', title: 'Quizzes', description: 'Create practice quizzes or check what you know.' },
  ];

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Paper
          radius="lg"
          p={{ base: 'lg', sm: 'xl' }}
          shadow="sm"
          style={{ background: 'linear-gradient(120deg, #1e3a8a 0%, #4338ca 55%, #6366f1 100%)' }}
        >
          <Stack gap="md">
            <Badge color="white" variant="light" w="fit-content">{majorName} learning space</Badge>
            <div>
              <Title order={1} c="white" mb="xs">
                Welcome{currentUser?.full_name ? `, ${currentUser.full_name}` : ' to MajorPro'}
              </Title>
              <Text c="indigo.0" size="lg" maw={620}>
                Build practical English skills through the subjects you already study.
              </Text>
            </div>
          </Stack>
        </Paper>

        <div>
          <Title order={2} size="h3" mb="xs">Your learning tools</Title>
          <Text c="dimmed" mb="lg">Choose a place to continue learning.</Text>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
            {features.map((feature) => (
              <Card
                key={feature.to}
                component={Link}
                to={feature.to}
                withBorder
                radius="lg"
                padding="lg"
                shadow="xs"
                className="dashboard-feature-card"
                style={{ height: '100%', color: 'inherit', textDecoration: 'none' }}
              >
                <Stack gap="md" h="100%">
                  <ThemeIcon size={48} radius="md" variant="light" color={feature.color}>
                    <Text fw={800} size="lg">{feature.icon}</Text>
                  </ThemeIcon>
                  <div>
                    <Text fw={700} mb={4}>{feature.title}</Text>
                    <Text size="sm" c="dimmed" lh={1.5}>{feature.description}</Text>
                  </div>
                  <Group mt="auto" justify="space-between">
                    <Text size="sm" fw={600} c="indigo">Open</Text>
                    <Text size="lg" c="indigo" aria-hidden="true">→</Text>
                  </Group>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </div>
      </Stack>
    </Container>
  );
}
