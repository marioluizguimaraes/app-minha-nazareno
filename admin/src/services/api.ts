import axios, { type AxiosError } from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_VERSION = import.meta.env.VITE_API_VERSION ?? 'v1';

/**
 * Cliente HTTP único do painel. Nesta fase os `services/*` ainda leem
 * `mocks/*.json` — este cliente só existe para já deixar o contrato pronto
 * para quando o backend real existir (ver seção 6.6 dos requisitos).
 *
 * Decisão de segurança: sessão do painel é **independente** da sessão do
 * app mobile (RNF-AD-001) e usa cookie de sessão `httpOnly`/`Secure`
 * definido pelo backend (`withCredentials: true`), em vez de token em
 * `localStorage`/`sessionStorage` — isso evita que um XSS consiga roubar
 * a sessão via JavaScript. Nenhum token de autenticação deve ser lido ou
 * gravado em storage acessível por script neste projeto.
 */
export const api = axios.create({
  baseURL: BASE_URL ? `${BASE_URL}/${API_VERSION}` : undefined,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Sessão expirada/inválida — quem consome o serviço decide o
      // redirecionamento (ex.: para a tela de login).
    }
    return Promise.reject(error);
  },
);

export default api;
