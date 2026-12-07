import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { RequireRole } from './auth/RequireRole';
import { useAuth } from './auth/useAuth';
import { LoginPage } from './pages/LoginPage';
import { HOME } from './roles';
import { ROUTES } from './routes';

function Home() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Home />} />
          {ROUTES.map((r) => (
            <Route
              key={r.path}
              path={r.path}
              element={<RequireRole roles={r.roles}>{r.element}</RequireRole>}
            />
          ))}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
