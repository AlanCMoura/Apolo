import { useEffect } from 'react';
import {
  BrowserRouter,
  NavLink,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Rules from './pages/Rules';
import Ingestion from './pages/Ingestion';
import NotFound from './pages/NotFound';
import { autoSignIn } from './services/auth';

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    meta: 'Visao geral',
    end: true,
  },
  {
    to: '/transacoes',
    label: 'Transacoes',
    meta: 'Movimentacoes',
  },
  {
    to: '/regras',
    label: 'Regras',
    meta: 'Automacoes',
  },
  {
    to: '/importacao',
    label: 'Importacao',
    meta: 'Arquivos',
  },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'nav-link',
    isActive ? 'nav-link-active' : '',
  ].join(' ');

function AppLayout() {
  const location = useLocation();
  const showHeader = location.pathname === '/';

  useEffect(() => {
    autoSignIn();
  }, []);

  return (
    <div className="app-shell">
      <div className="relative z-10 flex min-h-screen w-full flex-col gap-0 lg:flex-row">
        <aside className="animate-fade-up flex w-full flex-col gap-6 border-b border-[color:var(--border)] bg-[rgba(9,15,30,0.6)] px-6 py-8 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold text-[color:var(--accent)]"
              style={{
                background: 'rgba(13, 28, 30, 0.9)',
                border: '1px solid rgba(45, 191, 122, 0.35)',
              }}
            >
              A
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted">
                Apolo
              </p>
              <p className="font-heading text-lg font-semibold text-slate-100">
                Finance Core
              </p>
              <p className="text-xs text-muted">Sistema de analise tecnica</p>
            </div>
          </div>

          <nav className="grid gap-2 lg:flex lg:flex-col">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navLinkClass}
              >
                {() => <span>{item.label}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-[color:var(--border)] bg-[rgba(11,18,32,0.85)] p-4">
            <div className="flex items-center gap-2">
              <span className="status-dot" />
              <p className="eyebrow">Status</p>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-100">
              Sincronizacao ativa
            </p>
            <p className="text-xs text-muted">
              Ultima atualizacao ha 2 min
            </p>
          </div>
        </aside>

        <div className="flex flex-1 flex-col">
          {showHeader ? (
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--border)] px-6 py-6 lg:px-8">
              <div className="space-y-1">
                <p className="eyebrow">Painel principal</p>
                <h2 className="font-heading text-2xl font-semibold text-slate-100 md:text-3xl">
                  Gestao financeira tecnica
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-[color:var(--border)] bg-[rgba(11,18,32,0.85)] px-4 py-2">
                  <p className="text-xs text-muted">Saldo atual</p>
                  <p className="text-lg text-slate-100 font-mono">
                    R$ 84.230
                  </p>
                </div>
                <button className="btn-primary">
                  <span className="text-lg leading-none">+</span>
                  Nova analise
                </button>
              </div>
            </header>
          ) : null}

          <main className="flex-1 px-6 py-6 lg:px-8 lg:py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transacoes" element={<Transactions />} />
              <Route path="/regras" element={<Rules />} />
              <Route path="/importacao" element={<Ingestion />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
