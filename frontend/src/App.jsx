import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import NoteEditor from './pages/NoteEditor';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';

function NoteEditorRoute() {
  const { id } = useParams();

  return <NoteEditor key={id ?? 'new'} />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/notes/new" element={<NoteEditorRoute />} />
          <Route path="/notes/:id" element={<NoteEditorRoute />} />
          <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>

  );
}

export default App;