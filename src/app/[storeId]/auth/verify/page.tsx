'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useMenuAuth } from '@/infrastructure/hooks/useMenuAuth';

const EXPIRED_MESSAGE =
  'Este link expirou. Peça um novo no WhatsApp ou faça login com o código.';

/**
 * Destino do link do cardápio enviado pelo bot do WhatsApp:
 * /{slug}/auth/verify?token=...
 */
function VerifyContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { verifyToken } = useMenuAuth();
  const storeId = String(params?.storeId ?? '');
  const token = searchParams?.get('token') ?? null;
  const [error, setError] = useState<string | null>(token ? null : EXPIRED_MESSAGE);
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    verifyToken({ token }).then((result) => {
      if (result.success) {
        // Navegação completa para o AuthProvider reler o auth_token
        window.location.replace(`/${storeId}`);
      } else {
        setError(EXPIRED_MESSAGE);
      }
    });
  }, [token, storeId, verifyToken]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
        {error ? (
          <>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Link inválido</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              href={`/${storeId}`}
              className="block w-full py-3 px-4 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
            >
              Ir para o cardápio
            </Link>
          </>
        ) : (
          <>
            <div className="w-12 h-12 mx-auto mb-6 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin" />
            <p className="text-gray-600 font-medium">Verificando seu acesso...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function MenuLinkVerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyContent />
    </Suspense>
  );
}
