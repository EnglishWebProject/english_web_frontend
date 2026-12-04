import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('https://english-web-backend-chk7.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        if (!data.token || !data.user) {
          setMessage('Login response did not include a valid session.');
          return;
        }
        localStorage.setItem('currentUser', JSON.stringify({ ...data.user, token: data.token }));
        window.dispatchEvent(new Event('auth-change'));
        navigate('/dashboard');
      } else {
        setMessage(data.error || 'Login failed');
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
            <Title order={1} size="h2">Welcome back</Title>
            <Text c="dimmed" mt={6}>Log in to continue your major-focused English practice.</Text>
          </div>

          {location.state?.sessionExpired && (
            <Alert color="orange" variant="light">Your session expired. Please log in again.</Alert>
          )}
          {message && <Alert color="red" variant="light">{message}</Alert>}

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <PasswordInput
                label="Password"
                placeholder="Your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" fullWidth loading={loading} mt="xs">
                Log in
              </Button>
            </Stack>
          </form>

          <Text size="sm" c="dimmed" ta="center">
            New to MajorPro?{' '}
            <Anchor component={Link} to="/register" fw={600}>Create an account</Anchor>
          </Text>
        </Stack>
      </Paper>
    </Container>
  );
}
