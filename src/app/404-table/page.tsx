'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Table, AlertCircle, QrCode } from 'lucide-react';

export default function TableNotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Ícone de erro */}
        <div className="mb-8">
          <div className="mx-auto w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center">
            <Table className="w-12 h-12 text-orange-600" />
          </div>
        </div>

        {/* Título e descrição */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {t('errors.table.title')}
        </h1>
        
        <p className="text-gray-600 mb-8 leading-relaxed">
          {t('errors.table.desc')}
        </p>

        {/* Alertas informativos */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-start">
            <QrCode className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-left">
              <h3 className="text-sm font-medium text-blue-800 mb-1">
                {t('errors.table.todo_title')}
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• {t('errors.table.todo_qr')}</li>
                <li>• {t('errors.table.todo_restaurant')}</li>
                <li>• {t('errors.table.todo_waiter')}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Alertas informativos */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-left">
              <h3 className="text-sm font-medium text-amber-800 mb-1">
                {t('errors.table.causes_title')}
              </h3>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• {t('errors.table.cause_qr')}</li>
                <li>• {t('errors.table.cause_table')}</li>
                <li>• {t('errors.table.cause_system')}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Ações */}
        <div className="space-y-4">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <QrCode className="w-5 h-5 mr-2" />
            {t('errors.table.rescan')}
          </button>
          
          <button
            onClick={() => window.history.back()}
            className="w-full bg-amber-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-amber-700 transition-colors flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t('errors.back')}
          </button>
          
          <p className="text-sm text-gray-500">
            ou
          </p>
          
          <Link
            href="/"
            className="block w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            {t('errors.go_home')}
          </Link>
        </div>

        {/* Informações de contato */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-2">
            {t('errors.table.help_title')}
          </p>
          <p className="text-sm text-gray-600">
            {t('errors.table.help_desc')}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8">
          <div className="flex items-center justify-center mb-2">
            <span className="text-amber-600 font-bold text-lg mr-1">digi</span>
            <span className="text-gray-700 font-bold text-lg">menu</span>
          </div>
          <p className="text-xs text-gray-400">
            {t('errors.copyright', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </div>
  );
} 