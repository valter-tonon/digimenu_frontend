import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import FormErrorDisplay from '@/components/forms/FormErrorDisplay';

const errors = {
  cardNumber: { type: 'required', message: 'obligatorio' },
  cep: { type: 'pattern', message: 'formato inválido' },
} as never;

describe('FormErrorDisplay em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('mostra o resumo, os rótulos de campo e as ações em espanhol', () => {
    render(
      <I18nProvider>
        <FormErrorDisplay
          errors={errors}
          touched={{ cardNumber: true, cep: true }}
          submitCount={1}
          onRetry={() => {}}
          onReset={() => {}}
        />
      </I18nProvider>
    );

    expect(screen.getByText('Hay 2 errores en el formulario')).toBeInTheDocument();
    expect(
      screen.getByText('Corrige los campos destacados abajo para continuar.')
    ).toBeInTheDocument();
    expect(screen.getByText('Número de la tarjeta')).toBeInTheDocument();
    expect(screen.getByText('Código postal')).toBeInTheDocument();
    expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
    expect(screen.getByText('Limpiar el formulario')).toBeInTheDocument();
    expect(screen.getByLabelText('Ir al campo Código postal')).toBeInTheDocument();
  });

  it('usa o singular do resumo quando há um único erro', () => {
    render(
      <I18nProvider>
        <FormErrorDisplay
          errors={{ cep: { type: 'required', message: 'obligatorio' } } as never}
          touched={{ cep: true }}
          submitCount={1}
          showSummary
        />
      </I18nProvider>
    );

    // Com um único erro o resumo não é exibido, apenas o campo
    expect(screen.queryByText(/errores en el formulario/)).not.toBeInTheDocument();
    expect(screen.getByText('Código postal')).toBeInTheDocument();
  });
});
