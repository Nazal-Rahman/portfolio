import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { Layout } from './components/Layout';
import { ContentProvider } from './data/ContentContext';
import { initAnalytics } from './lib/firebase';
import { navigate, useLocation, useScrollToTopOnPathChange } from './router';
import { About } from './pages/About';
import { Admin } from './pages/Admin';
import { Credentials } from './pages/Credentials';
import { Home } from './pages/Home';
import { Journey } from './pages/Journey';
import { NotFound } from './pages/NotFound';
import { Project } from './pages/Project';
import { Work } from './pages/Work';

initAnalytics();

function Routes() {
  const { path } = useLocation();
  useScrollToTopOnPathChange(path);

  if (path === '/admi') {
    navigate('/admin');
    return <Admin />;
  }
  if (path === '/') return <Home />;
  if (path === '/work') return <Work />;
  if (path.startsWith('/work/')) return <Project slug={decodeURIComponent(path.slice('/work/'.length))} />;
  if (path === '/journey') return <Journey />;
  if (path === '/credentials') return <Credentials />;
  if (path === '/about') return <About />;
  if (path === '/admin' || path.startsWith('/admin/')) return <Admin />;
  return <NotFound />;
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <ContentProvider>
      <Layout>
        <Routes />
      </Layout>
    </ContentProvider>
  </StrictMode>,
);
