import Link from 'next/link';
import { RecuperarForm } from '@/features/auth/recuperar-form';

export default async function RecuperarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; estado?: string }>;
}) {
  const { error, estado } = await searchParams;
  return (
    <>
      <h2 className="font-heading mb-6 text-xl">Recuperar contraseña</h2>
      {error === 'enlace' && (
        <p role="alert" className="text-red mb-4 text-sm">
          El enlace no es válido, venció o ya se usó. Pedí uno nuevo y usá el
          del último correo que recibas.
        </p>
      )}
      {estado === 'actualizada' ? (
        <p role="status" className="text-green text-sm">
          Tu contraseña se actualizó.
        </p>
      ) : (
        <RecuperarForm />
      )}
      <Link
        href="/login"
        className="text-ink-faint hover:text-primary mt-4 block text-center text-xs"
      >
        Volver al inicio de sesión
      </Link>
    </>
  );
}
