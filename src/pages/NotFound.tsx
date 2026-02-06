import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="space-y-6 text-center">
      <div className="tag justify-center">404</div>
      <h2 className="font-heading text-2xl text-slate-100">
        Pagina nao encontrada
      </h2>
      <p className="text-sm text-muted">
        Verifique o endereco ou volte para a pagina inicial.
      </p>
      <Link
        to="/"
        className="btn-primary"
      >
        Voltar para Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
