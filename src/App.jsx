import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Anchor, Box, Button, Container, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { AUTH_SESSION_EXPIRED_EVENT } from './utils/authFetch';
import { getJwtExpirationMs } from './utils/jwt';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Flashcards from './components/Flashcards';
import FlashcardReview from './components/FlashcardReview';
import VocabularyTopics from './components/VocabularyTopics';
import VocabularyTopic from './components/VocabularyTopic';
import DocumentDetail from './components/DocumentDetail';
import Documents from './components/Documents';
import QuizList from './components/QuizList';
import QuizBuilder from './components/QuizBuilder';
import QuizDetail from './components/QuizDetail';
import QuizTaker from './components/QuizTaker';
import QuizResults from './components/QuizResults';
import ProtectedRoute from './components/ProtectedRoute';

function AppHeader({ currentUser, onLogout }) {
  const { pathname } = useLocation();
  const isDashboard = pathname.replace(/\/+$/, '') === '/dashboard';

  return (
    <Box component="header" bg="white" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
      <Container size="lg" py="sm">
        <Group justify="space-between" align="center" gap="md" wrap="wrap">
          <Anchor component={Link} to="/dashboard" underline="never" c="dark">
            <Group gap="sm" wrap="nowrap">
              <ThemeIcon size={40} radius="md" variant="filled">
                <Text fw={800} c="white">M</Text>
              </ThemeIcon>
              <Stack gap={0}>
                <Text fw={800} size="lg" lh={1.1}>MajorPro</Text>
                <Text size="xs" c="dimmed">English for your major</Text>
              </Stack>
            </Group>
          </Anchor>

          <Group gap={4} wrap="wrap" justify="flex-end">
            {!currentUser && (
              <>
                <Button component={Link} to="/login" variant="subtle" color="gray">Log in</Button>
                <Button component={Link} to="/register">Sign up</Button>
              </>
            )}
            {currentUser && (
              <>
                <Button component={Link} to="/dashboard" variant="subtle" color="gray">Home</Button>
                {!isDashboard && (
                  <>
                    <Button component={Link} to="/vocabulary" variant="subtle" color="gray">Vocabulary</Button>
                    <Button component={Link} to="/documents" variant="subtle" color="gray">Documents</Button>
                    <Button component={Link} to="/flashcards" variant="subtle" color="gray">Flashcards</Button>
                    <Button component={Link} to="/quizzes" variant="subtle" color="gray">Quizzes</Button>
                  </>
                )}
                <Button onClick={onLogout} variant="light" color="red">Log out</Button>
              </>
            )}
          </Group>
        </Group>
      </Container>
    </Box>
  );
}

function AuthSessionManager({ currentUser, onExpire }) {
  const navigate = useNavigate();
  const token = currentUser?.token;

  useEffect(() => {
    if (!token) return undefined;

    const expiresAt = getJwtExpirationMs(token);
    let expired = false;
    const expireSession = () => {
      if (expired) return;
      expired = true;
      onExpire();
      navigate('/login', { replace: true, state: { sessionExpired: true } });
    };

    if (!expiresAt || expiresAt <= Date.now()) {
      expireSession();
      return undefined;
    }

    const timeoutId = window.setTimeout(expireSession, expiresAt - Date.now());
    const checkExpiration = () => {
      if (Date.now() >= expiresAt) expireSession();
    };
    const checkOnVisibility = () => {
      if (document.visibilityState === 'visible') checkExpiration();
    };
    const handleUnauthorized = (event) => {
      if (event.detail?.token === token) expireSession();
    };

    window.addEventListener('focus', checkExpiration);
    document.addEventListener('visibilitychange', checkOnVisibility);
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleUnauthorized);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('focus', checkExpiration);
      document.removeEventListener('visibilitychange', checkOnVisibility);
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleUnauthorized);
    };
  }, [token, onExpire, navigate]);

  return null;
}

function readCurrentUser() {
  const stored = localStorage.getItem('currentUser');
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem('currentUser');
    return null;
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(readCurrentUser);

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(readCurrentUser());
    };
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    window.dispatchEvent(new Event('auth-change'));
  }, []);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      clearSession();
      window.location.href = '/login';
    }
  };

  return (
    <BrowserRouter>
      <AuthSessionManager currentUser={currentUser} onExpire={clearSession} />
      <AppHeader currentUser={currentUser} onLogout={handleLogout} />
      <Box component="main" mih="calc(100vh - 70px)">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/vocabulary" element={<VocabularyTopics />} />
            <Route path="/vocabulary/:topic" element={<VocabularyTopic />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/documents/:id" element={<DocumentDetail />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/flashcards/review" element={<FlashcardReview />} />
            <Route path="/quizzes" element={<QuizList />} />
            <Route path="/quizzes/new" element={<QuizBuilder />} />
            <Route path="/quizzes/:id" element={<QuizDetail />} />
            <Route path="/quizzes/:id/take" element={<QuizTaker />} />
            <Route path="/quizzes/:id/result/:attemptId" element={<QuizResults />} />
          </Route>
        </Routes>
      </Box>
    </BrowserRouter>
  );
}
