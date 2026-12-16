import { HttpErrorResponse } from '@angular/common/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService language', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.removeItem('buckme_feedback_language');
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.removeItem('buckme_feedback_language');
  });

  it.each([
    ['en', 'BuckPix sent'],
    ['es', 'BuckPix enviado'],
    ['pt-BR', 'BuckPix enviado'],
  ])('renders transaction details in %s', (language, title) => {
    const service = new ToastService();
    service.setLanguage(language);
    service.show('success', 'transferSent', { amount: 1234.56, tag: 'jason' });

    expect(service.toasts()[0]).toMatchObject({ kind: 'success', language, title });
    const money = new Intl.NumberFormat(language, { style: 'currency', currency: 'USD' });
    expect(service.toasts()[0].message).toContain(money.format(1234.56));
    expect(service.toasts()[0].message).toContain('@jason');
  });

  it('persists the language and translates API errors using their code', () => {
    new ToastService().setLanguage('pt-BR');
    const service = new ToastService();
    service.showError(new HttpErrorResponse({
      status: 422,
      error: { errorCode: 'INSUFFICIENT_FUNDS', detail: 'Backend fallback in English' },
    }));

    expect(service.language()).toBe('pt-BR');
    expect(service.toasts()[0].title).toBe('Saldo insuficiente');
    expect(service.toasts()[0].message).not.toContain('Backend fallback');
  });

  it('handles unknown and network errors in the selected language', () => {
    const service = new ToastService();
    service.setLanguage('es');
    service.showError(new HttpErrorResponse({ status: 500, error: { errorCode: 'UNKNOWN' } }));
    service.showError(new HttpErrorResponse({ status: 0 }));

    expect(service.toasts().map((toast) => toast.title)).toEqual([
      'Operación fallida',
      'Conexión perdida',
    ]);
  });
});
