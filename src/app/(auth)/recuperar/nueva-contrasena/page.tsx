import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { confirmarRecuperacionAction } from '@/features/auth/actions';
import { NuevaContrasenaForm } from '@/features/auth/nueva-contrasena-form';
import { createClient } from '@/lib/supabase/server';

export default async function NuevaContrasenaPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string | string[] }>;
}) {
  const { token_hash: tokenHash } = await searchParams;
  if (typeof tokenHash === 'string' && tokenHash) {
    return (
      <>
        <h2 className="font-heading mb-6 text-xl">Restablecer contraseña</h2>
        <form action={confirmarRecuperacionAction.bind(null, tokenHash)}>
          <Button type="submit" className="w-full">
            Continuar
          </Button>
        </form>
      </>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect('/recuperar?error=enlace');
  }

  return (
    <>
      <h2 className="font-heading mb-6 text-xl">Restablecer contraseña</h2>
      <NuevaContrasenaForm userId={user.id} />
    </>
  );
}
