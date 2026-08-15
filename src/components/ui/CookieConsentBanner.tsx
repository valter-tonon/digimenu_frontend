'use client';

import { useState, useEffect } from 'react';
import { X, Shield, Info } from 'lucide-react';
import { useUserTracking } from '@/hooks/useUserTracking';
import { useTranslation } from 'react-i18next';

interface CookieConsentBannerProps {
  onAccept?: () => void;
  onDecline?: () => void;
}

export function CookieConsentBanner({ onAccept, onDecline }: CookieConsentBannerProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { isOptedOut, initializeTracking, optOut } = useUserTracking();

  useEffect(() => {
    // Verificar se o usuário já fez uma escolha
    const hasConsent = localStorage.getItem('cookie_consent');
    
    // Mostrar banner apenas se não há consentimento e não optou por sair
    if (!hasConsent && !isOptedOut) {
      setIsVisible(true);
    }
  }, [isOptedOut]);

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'accepted');
    initializeTracking(); // Iniciar rastreamento
    setIsVisible(false);
    onAccept?.();
  };

  const handleDecline = () => {
    localStorage.setItem('cookie_consent', 'declined');
    optOut(); // Marcar como opt-out
    setIsVisible(false);
    onDecline?.();
  };

  const handleDismiss = () => {
    // Fechar sem fazer nada (usuário pode decidir depois)
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-cookie-banner bg-white border-t shadow-lg">
      <div className="container mx-auto p-4 max-w-4xl">
        <div className="flex items-start justify-between">
          <div className="flex-1 mr-4">
            <div className="flex items-center mb-2">
              <Shield className="w-5 h-5 text-primary mr-2" />
              <h3 className="font-semibold text-gray-800">{t('cookies.title')}</h3>
            </div>
            
            <p className="text-sm text-gray-600 mb-3">
              {t('cookies.desc')}
            </p>

            {showDetails && (
              <div className="bg-gray-50 p-3 rounded-lg mb-3 text-sm text-gray-700">
                <h4 className="font-medium mb-2">{t('cookies.details_title')}</h4>
                <ul className="space-y-1 text-xs">
                  <li>• <strong>{t('cookies.detail_id_label')}</strong> {t('cookies.detail_id')}</li>
                  <li>• <strong>{t('cookies.detail_source_label')}</strong> {t('cookies.detail_source')}</li>
                  <li>• <strong>{t('cookies.detail_orders_label')}</strong> {t('cookies.detail_orders')}</li>
                  <li>• <strong>{t('cookies.detail_prefs_label')}</strong> {t('cookies.detail_prefs')}</li>
                </ul>
                <p className="mt-2 text-xs">
                  <strong>{t('cookies.rights_label')}</strong> {t('cookies.rights')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleAccept}
                className="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                {t('cookies.accept')}
              </button>
              
              <button
                onClick={handleDecline}
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                {t('cookies.decline')}
              </button>
              
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-primary text-sm font-medium hover:underline flex items-center"
              >
                <Info className="w-4 h-4 mr-1" />
                {showDetails ? t('cookies.less_details') : t('cookies.more_details')}
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={t('cookies.dismiss')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}