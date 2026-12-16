import { Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UiStateService } from './ui-state.service';
import {
  AccountSummary,
  OperationResult,
  PendingTransactionItem,
  RecipientLookup,
  StatementResponse,
  VirtualCard,
} from './models';

@Injectable({ providedIn: 'root' })
export class BankService {
  private readonly http = inject(HttpClient);
  private readonly uiState = inject(UiStateService);

  readonly account = signal<AccountSummary | null>(null);
  readonly card = signal<VirtualCard | null>(null);
  readonly pending = signal<PendingTransactionItem[]>([]);

  constructor() {
    effect(() => {
      const acc = this.account();
      if (!acc) return;
      const isPremium = acc.tier === 'PREMIUM_BLACK' || acc.checkingLimit > 500000;
      this.uiState.setPremiumTheme(isPremium);
    });
  }

  refreshAccount(): Observable<AccountSummary> {
    return this.http.get<AccountSummary>('/api/account/me').pipe(
      tap((acc) => this.account.set(acc))
    );
  }

  lookupRecipient(query: string): Observable<RecipientLookup> {
    const params = new HttpParams().set('q', query);
    return this.http.get<RecipientLookup>('/api/account/lookup', { params });
  }

  updateSavingsLock(locked: boolean): Observable<AccountSummary> {
    return this.http
      .patch<AccountSummary>('/api/account/savings-lock', { locked })
      .pipe(tap((acc) => this.account.set(acc)));
  }

  transferBuckPix(recipient: string, amount: number, description: string): Observable<OperationResult> {
    return this.http
      .post<OperationResult>(
        '/api/transactions/buckpix',
        { recipient, amount, description },
        { headers: this.idempotencyHeaders() }
      )
      .pipe(tap((res) => this.account.set(res.account)));
  }

  buckYourself(amount: number, description?: string): Observable<OperationResult> {
    return this.http
      .post<OperationResult>(
        '/api/transactions/buck-yourself',
        { amount, description },
        { headers: this.idempotencyHeaders() }
      )
      .pipe(tap((res) => this.account.set(res.account)));
  }

  withdrawSavings(amount: number): Observable<OperationResult> {
    return this.http
      .post<OperationResult>(
        '/api/transactions/savings/withdraw',
        { amount },
        { headers: this.idempotencyHeaders() }
      )
      .pipe(tap((res) => this.account.set(res.account)));
  }

  atmDeposit(amount: number): Observable<OperationResult> {
    return this.http
      .post<OperationResult>(
        '/api/transactions/atm/deposit',
        { amount },
        { headers: this.idempotencyHeaders() }
      )
      .pipe(tap((res) => this.account.set(res.account)));
  }

  atmWithdraw(amount: number): Observable<OperationResult> {
    return this.http
      .post<OperationResult>(
        '/api/transactions/atm/withdraw',
        { amount },
        { headers: this.idempotencyHeaders() }
      )
      .pipe(tap((res) => this.account.set(res.account)));
  }

  claimStreetPayout(amount: number): Observable<AccountSummary> {
    return this.http
      .post<AccountSummary>('/api/transactions/atm/payout', { amount })
      .pipe(tap((acc) => this.account.set(acc)));
  }

  getStatement(filter = 'ALL', page = 0, size = 25): Observable<StatementResponse> {
    const params = new HttpParams()
      .set('filter', filter)
      .set('page', page)
      .set('size', size);
    return this.http.get<StatementResponse>('/api/transactions', { params });
  }

  loadPending(): Observable<PendingTransactionItem[]> {
    return this.http
      .get<PendingTransactionItem[]>('/api/transactions/pending')
      .pipe(tap((list) => this.pending.set(list)));
  }

  claimPending(id: string): Observable<OperationResult> {
    return this.http.post<OperationResult>(`/api/transactions/pending/${id}/claim`, {}).pipe(
      tap((res) => {
        this.account.set(res.account);
        this.pending.update((list) => list.filter((p) => p.id !== id));
      })
    );
  }

  declinePending(id: string): Observable<void> {
    return this.http.post<void>(`/api/transactions/pending/${id}/decline`, {}).pipe(
      tap(() => this.pending.update((list) => list.filter((p) => p.id !== id)))
    );
  }

  loadCard(): Observable<VirtualCard> {
    return this.http.get<VirtualCard>('/api/card').pipe(tap((c) => this.card.set(c)));
  }

  setCardFrozen(frozen: boolean): Observable<VirtualCard> {
    return this.http
      .patch<VirtualCard>('/api/card/freeze', { frozen })
      .pipe(tap((c) => this.card.set(c)));
  }

  updateCardLimit(spendingLimit: number): Observable<VirtualCard> {
    return this.http
      .patch<VirtualCard>('/api/card/limit', { spendingLimit })
      .pipe(tap((c) => this.card.set(c)));
  }

  rotateCardCvv(): Observable<VirtualCard> {
    return this.http.post<VirtualCard>('/api/card/rotate-cvv', {}).pipe(tap((c) => this.card.set(c)));
  }

  private idempotencyHeaders(): HttpHeaders {
    const key = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return new HttpHeaders({ 'Idempotency-Key': key });
  }
}
