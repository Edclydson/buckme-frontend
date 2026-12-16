import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { FeedbackKey, FeedbackLanguage, feedbackMessages, statusMessages } from './feedback-messages';

const LANGUAGE_KEY = 'buckme_feedback_language';
type MessageValues = Readonly<Record<string, string | number>>;

export interface BuckToast {
  id: number;
  kind: 'success' | 'error' | 'tier';
  language: FeedbackLanguage;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  private readonly selectedLanguage = signal(this.initialLanguage());
  readonly language = this.selectedLanguage.asReadonly();
  readonly toasts = signal<BuckToast[]>([]);

  setLanguage(language: string): void {
    if (!this.isLanguage(language)) return;

    this.selectedLanguage.set(language);
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // Keep the current selection when storage is unavailable.
    }
  }

  text(key: keyof typeof statusMessages): string {
    return statusMessages[key][this.language()];
  }

  show(kind: BuckToast['kind'], key: FeedbackKey, values: MessageValues = {}, durationMs = 4200): void {
    const language = this.language();
    const currency = new Intl.NumberFormat(language, { style: 'currency', currency: 'USD' });
    const [title, detail] = feedbackMessages[key][language];
    const message = detail.replace(/\{(\w+)\}/g, (_, name: string) => {
      const value = values[name];
      return typeof value === 'number' ? currency.format(value) : (value ?? '');
    });

    const id = ++this.counter;
    this.toasts.update((list) => [...list.slice(-2), { id, kind, language, title, message }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  showError(error: HttpErrorResponse, fallback: FeedbackKey = 'unavailable'): void {
    const code: unknown = error.error?.errorCode;
    if (typeof code === 'string' && /^[A-Z_]+$/.test(code) && Object.hasOwn(feedbackMessages, code)) {
      this.show('error', code as FeedbackKey, code === 'PAYOUT_TOO_HIGH' ? { amount: 15000 } : {});
      return;
    }
    this.show('error', error.status === 0 ? 'offline' : fallback);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private initialLanguage(): FeedbackLanguage {
    try {
      const stored = localStorage.getItem(LANGUAGE_KEY);
      if (stored && this.isLanguage(stored)) return stored;
    } catch {
      // Use the browser language when storage is unavailable.
    }

    const browserLanguage = globalThis.navigator?.language?.toLowerCase().split('-')[0];
    if (browserLanguage === 'pt') return 'pt-BR';
    return browserLanguage === 'es' ? 'es' : 'en';
  }

  private isLanguage(language: string): language is FeedbackLanguage {
    return language === 'en' || language === 'es' || language === 'pt-BR';
  }
}
