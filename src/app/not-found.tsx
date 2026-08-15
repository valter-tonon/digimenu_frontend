'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4 py-12">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-800">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mt-4">{t('errors.page_not_found.title')}</h2>
        <p className="text-gray-600 mt-2 mb-8">
          {t('errors.page_not_found.desc')}
        </p>
        <p className="text-gray-600 mb-8">
          {t('errors.page_not_found.hint')}
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors"
        >
          {t('errors.page_not_found.back_home')}
        </Link>
      </div>
    </div>
  );
}
