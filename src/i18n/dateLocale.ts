import { ptBR, es, enUS } from 'date-fns/locale';

/**
 * O tipo `Locale` do date-fns não é importável com o moduleResolution deste
 * projeto, então derivamos a partir de um locale concreto.
 */
type DateFnsLocale = typeof ptBR;

/** Locales do date-fns por idioma do i18n. */
const DATE_LOCALES: Record<string, DateFnsLocale> = { pt: ptBR, es, en: enUS };

/**
 * Resolve o locale do date-fns a partir do idioma ativo do i18n.
 * O prefixo cobre variantes regionais (es-AR, pt-PT); o padrão é pt-BR.
 */
export function dateFnsLocale(language: string): DateFnsLocale {
  return DATE_LOCALES[language.split('-')[0]] || ptBR;
}
