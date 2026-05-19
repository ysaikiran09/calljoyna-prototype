import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ActiveCall from './pages/ActiveCall';
import CallDetail from './pages/CallDetail';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/call/active" element={<ActiveCall />} />
        <Route path="/call/:id" element={<CallDetail />} />
      </Routes>
    </Layout>
  );
}
