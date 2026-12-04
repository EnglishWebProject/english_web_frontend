import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Anchor, Button, Container, Paper, PasswordInput, Select, Stack, Text, TextInput, Title } from '@mantine/core';

const MAJORS = [
  { id: 1, name: 'Computer Science' },
  { id: 2, name: 'Graphic & Digital Design' },
  { id: 3, name: 'Business Management' },
];

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [majorId, setMajorId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('https://english-web-backend-chk7.onrender.com/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName, major_id: majorId ? parseInt(majorId) : null }),
      });
      const data = await res.json();
      if (res.ok) {
        window.dispatchEvent(new Event('auth-change'));
        navigate('/login');
      } else {
        setMessage(data.error || 'Registration failed');
      }
    } catch {
      setMessage('Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} py="xl">
      <Paper withBorder shadow="sm" radius="lg" p={{ base: 'lg', sm: 'xl' }}>
        <Stack gap="lg">
          <div>
            <Title order={1} size="h2">Create your account</Title>
            <Text c="dimmed" mt={6}>Choose your major to tailor your learning space.</Text>
          </div>

          {message && <Alert color="red" variant="light">{message}</Alert>}

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Full name"
                placeholder="Your name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <TextInput
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Select
                label="Your major"
                placeholder="Select your major"
                data={MAJORS.map((major) => ({ value: String(major.id), label: major.name }))}
                value={majorId}
                onChange={setMajorId}
                required
              />
              <PasswordInput
                label="Password"
                placeholder="Create a password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                description="Use at least 8 characters."
                minLength={8}
                required
              />
              <Button type="submit" fullWidth loading={loading} mt="xs">
                Create account
              </Button>
            </Stack>
          </form>

          <Text size="sm" c="dimmed" ta="center">
            Already have an account?{' '}
            <Anchor component={Link} to="/login" fw={600}>Log in</Anchor>
          </Text>
        </Stack>
      </Paper>
    </Container>
  );
}
