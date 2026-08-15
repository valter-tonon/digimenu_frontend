import { describe, it, expect } from 'vitest';
import { format } from 'date-fns';
import { dateFnsLocale } from '@/i18n/dateLocale';

describe('Locale do date-fns por idioma', () => {
  const day = new Date(2026, 6, 1);

  it('formata no idioma pedido', () => {
    expect(format(day, 'MMMM', { locale: dateFnsLocale('pt-BR') })).toBe('julho');
    expect(format(day, 'MMMM', { locale: dateFnsLocale('es') })).toBe('julio');
    expect(format(day, 'MMMM', { locale: dateFnsLocale('en') })).toBe('July');
  });

  it('resolve variantes regionais pelo prefixo e cai em pt-BR quando desconhecido', () => {
    expect(format(day, 'MMMM', { locale: dateFnsLocale('es-AR') })).toBe('julio');
    expect(format(day, 'MMMM', { locale: dateFnsLocale('xx') })).toBe('julho');
  });
});
