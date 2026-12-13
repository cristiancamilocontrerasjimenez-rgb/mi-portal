import { Lock, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { AuthStatus, UserPublic } from '../shared/types.ts';

interface AuthModalProps {
  open: boolean;
  defaultTab: 'login' | 'register' | 'admin';
  authStatus: AuthStatus;
  onClose: () => void;
  onAuthSuccess: (user: UserPublic, token: string) => void;
}

export function AuthModal({
  open,
  defaultTab,
  authStatus,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register' | 'admin'>(defaultTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(defaultTab);
      setError(null);
      setPassword('');
      setPasscode('');
    }
  }, [open, defaultTab]);

  if (!open) return null;

  const isAdminBootstrap =
    tab === 'admin' && !authStatus.envPasscodeConfigured && !authStatus.adminClaimed;
  const isEnvAdminMode = tab === 'admin' && authStatus.envPasscodeConfigured;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let endpoint = '/api/auth/login';
      let payload: Record<string, string> = { email, password };

      if (tab === 'register') {
        endpoint = '/api/auth/register';
        payload = { name, email, password };
      } else if (isAdminBootstrap) {
        endpoint = '/api/auth/admin-claim';
        payload = { name, email, password };
      } else if (isEnvAdminMode) {
        endpoint = '/api/auth/admin-passcode';
        payload = { name, passcode };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: UserPublic;
        token?: string;
        error?: string;
      };

      if (!res.ok || !data.user || !data.token) {
        setError(data.error ?? 'No se pudo completar la autenticación.');
        return;
      }

      if (tab === 'admin' && data.user.role !== 'admin') {
        setError('Esta cuenta no tiene permisos de administrador.');
        return;
      }

      onAuthSuccess(data.user, data.token);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-2xl border border-black/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-black/8 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5A5A63]">My Portal · Acceso de usuarios</p>
            <h2
              id="auth-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#111113]"
            >
              {tab === 'register'
                ? 'Crear cuenta de cliente'
                : tab === 'admin'
                  ? isAdminBootstrap
                    ? 'Configurar administrador'
                    : 'Acceso de administrador'
                  : 'Iniciar sesión'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de acceso"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A5A63] hover:text-[#111113] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F2EE] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'login'
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-[#5A5A63] hover:text-[#111113]'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-[#5A5A63] hover:text-[#111113]'
              }`}
            >
              Registro
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'admin'
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-[#5A5A63] hover:text-[#111113]'
              }`}
            >
              Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isAdminBootstrap && (
            <div className="p-3.5 rounded-lg bg-[#1D4ED8]/6 border border-[#1D4ED8]/20 text-xs text-[#1E3A8A] leading-relaxed">
              Primer inicio: registra las credenciales del administrador principal de My Portal para habilitar la gestión de catálogo y pedidos.
            </div>
          )}

          {(tab === 'register' || isAdminBootstrap || isEnvAdminMode) && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-[#111113] mb-1.5"
              >
                Nombre completo
              </label>
              <input
                id="auth-name"
                type="text"
                required={!isEnvAdminMode}
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEnvAdminMode ? 'Ej: Administrador (opcional)' : 'Ej: Laura Martínez'}
                className="w-full h-11 px-3.5 bg-white border border-black/12 rounded-lg text-sm text-[#111113] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          )}

          {!isEnvAdminMode && (
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#111113] mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full h-11 px-3.5 bg-white border border-black/12 rounded-lg text-sm text-[#111113] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          )}

          {isEnvAdminMode ? (
            <div>
              <label
                htmlFor="auth-passcode"
                className="block text-xs font-semibold text-[#111113] mb-1.5"
              >
                Clave de administrador
              </label>
              <input
                id="auth-passcode"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Ingresa la clave configurada"
                className="w-full h-11 px-3.5 bg-white border border-black/12 rounded-lg text-sm text-[#111113] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#111113] mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full h-11 px-3.5 bg-white border border-black/12 rounded-lg text-sm text-[#111113] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 px-5 rounded-lg text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {tab === 'register' ? (
              <UserPlus className="w-4 h-4" aria-hidden="true" />
            ) : tab === 'admin' ? (
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {submitting
                ? 'Procesando...'
                : tab === 'register'
                  ? 'Crear cuenta'
                  : isAdminBootstrap
                    ? 'Guardar y entrar como Admin'
                    : tab === 'admin'
                      ? 'Entrar al panel Admin'
                      : 'Iniciar sesión'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
