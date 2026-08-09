import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="flex flex-col items-center gap-2 py-24 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-text-secondary">O endereço acessado não existe no painel.</p>
      <Link to="/" className="font-semibold text-accent-olive underline">
        Voltar para a Visão Geral
      </Link>
    </section>
  );
}
