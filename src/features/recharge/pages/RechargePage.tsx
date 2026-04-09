import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search, Smartphone, TowerControl, WalletCards, Zap } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { operatorsApi, plansApi } from '../../../core/api/services';
import type { OperatorResponse, PlanResponse } from '../../../types';
import { EmptyState, PageHeader } from '../../../shared/components';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';

type RechargeSelectionState = {
  mobileNumber?: string;
  selectedOp?: OperatorResponse;
  selectedPlan?: PlanResponse;
};

const RechargePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [operators, setOperators] = useState<OperatorResponse[]>([]);
  const [plans, setPlans] = useState<PlanResponse[]>([]);
  const [selectedOp, setSelectedOp] = useState<OperatorResponse | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanResponse | null>(null);
  const [search, setSearch] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [plansLoading, setPlansLoading] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    operatorsApi.getAll().then((response) => {
      setOperators(response.data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const restoreState = location.state as RechargeSelectionState | null;
    const restoredMobileNumber = restoreState?.mobileNumber?.trim() ?? '';

    if (!/^\d{10}$/.test(restoredMobileNumber) || !restoreState?.selectedOp) {
      return;
    }

    setMobileNumber(restoredMobileNumber);
    setSelectedOp(restoreState.selectedOp);
    setSearch('');
    setPlansLoading(true);

    plansApi
      .getByOperator(restoreState.selectedOp.id)
      .then(({ data }) => {
        setPlans(data);
        if (!restoreState.selectedPlan) {
          setSelectedPlan(null);
          return;
        }

        const restoredPlan = data.find((plan) => plan.id === restoreState.selectedPlan?.id) ?? restoreState.selectedPlan;
        setSelectedPlan(restoredPlan);
      })
      .finally(() => {
        setPlansLoading(false);
      });
  }, [location.state]);

  const loadPlans = useCallback(async (operator: OperatorResponse) => {
    setSelectedOp(operator);
    setSelectedPlan(null);
    setPlansLoading(true);
    try {
      const { data } = await plansApi.getByOperator(operator.id);
      setPlans(data);
    } finally {
      setPlansLoading(false);
    }
  }, []);

  const handleMobileNumberChange = (value: string) => {
    const nextMobileNumber = value.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(nextMobileNumber);
    setSelectedOp(null);
    setSelectedPlan(null);
    setPlans([]);
    setSearch('');
  };

  const normalizedMobileNumber = mobileNumber.trim();
  const isMobileValid = /^\d{10}$/.test(normalizedMobileNumber);

  const filteredPlans = useMemo(
    () =>
      plans.filter((plan) =>
        !debouncedSearch ||
        (plan.description || '').toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        String(plan.price).includes(debouncedSearch) ||
        plan.validity.toLowerCase().includes(debouncedSearch.toLowerCase()),
      ),
    [debouncedSearch, plans],
  );

  const canContinue = isMobileValid && selectedOp && selectedPlan;

  const stepItems = [
    { label: 'Enter Number', active: true, completed: isMobileValid },
    { label: 'Choose Operator', active: isMobileValid, completed: !!selectedOp },
    { label: 'Select Plan', active: !!selectedOp, completed: !!selectedPlan },
    { label: 'Payment Setup', active: !!selectedPlan, completed: false },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Recharge"
        subtitle="Build the recharge here. Payment method and Razorpay open on the next page."
      />

      <section className="theme-progress-shell sticky top-20 z-20 overflow-hidden rounded-[32px] border border-sky-400/20 p-6 shadow-[0_28px_90px_rgba(2,6,23,0.38)] backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          {stepItems.map((item, index) => (
            <React.Fragment key={item.label}>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-bold ${
                    item.completed
                      ? 'border-emerald-400 bg-emerald-500 text-white'
                      : item.active
                        ? 'border-sky-400/50 bg-sky-500/10 text-sky-100'
                        : 'border-slate-700 bg-slate-900/60 text-slate-500'
                  }`}
                >
                  {item.completed ? <Check size={16} /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${item.active ? 'text-white' : 'text-slate-500'}`}>{item.label}</span>
              </div>
              {index < stepItems.length - 1 && (
                <div className={`hidden h-px min-w-10 flex-1 sm:block ${item.completed ? 'bg-emerald-400/70' : 'bg-slate-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="theme-feature-card card overflow-hidden border border-sky-400/15">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300">
                  <Smartphone size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Step 1</p>
                  <h3 className="font-display text-xl font-bold text-white">Enter Mobile Number</h3>
                </div>
              </div>

              <label htmlFor="mobileNumber" className="mb-2 block text-sm text-slate-400">
                Recharge number
              </label>
              <input
                id="mobileNumber"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                value={mobileNumber}
                onChange={(e) => handleMobileNumberChange(e.target.value)}
                placeholder="10-digit mobile number"
                className="input-field"
              />

              <div className={`mt-4 rounded-2xl px-4 py-3 text-sm ${isMobileValid ? 'bg-emerald-500/10 text-emerald-200' : 'theme-muted-block text-slate-400'}`}>
                {isMobileValid ? 'Mobile number confirmed. Continue with operator selection.' : 'Enter a valid 10-digit number to unlock operators.'}
              </div>
            </div>

            <div className={`card ${isMobileValid ? '' : 'opacity-60'}`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                  <TowerControl size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Step 2</p>
                  <h3 className="font-display text-xl font-bold text-white">Select Operator</h3>
                </div>
              </div>

              {!isMobileValid ? (
                <div className="theme-muted-block rounded-2xl px-4 py-8 text-center text-sm text-slate-500">
                  Operator selection becomes available after a valid mobile number is entered.
                </div>
              ) : loading ? (
                <div className="grid gap-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-16 rounded-2xl bg-surface-elevated shimmer-bg" />
                  ))}
                </div>
              ) : operators.length === 0 ? (
                <EmptyState title="No operators found" icon="." />
              ) : (
                <div className="grid gap-3">
                  {operators.map((operator) => (
                    <button
                      key={operator.id}
                      type="button"
                      onClick={() => loadPlans(operator)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        selectedOp?.id === operator.id
                          ? 'border-sky-400/60 bg-sky-500/10 shadow-[0_12px_35px_rgba(14,165,233,0.14)]'
                          : 'border-surface-border bg-surface-card hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{operator.name}</p>
                          <p className="mt-1 text-sm text-slate-400">Load plans for this operator.</p>
                        </div>
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            selectedOp?.id === operator.id ? 'bg-sky-500 text-white' : 'bg-surface-elevated text-slate-400'
                          }`}
                        >
                          {selectedOp?.id === operator.id ? <Check size={16} /> : operator.name.slice(0, 2).toUpperCase()}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={`card ${selectedOp ? '' : 'opacity-60'}`}>
            <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                  <Zap size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Step 3</p>
                  <h3 className="font-display text-xl font-bold text-white">
                    {selectedOp ? `${selectedOp.name} Plans` : 'Choose a Plan'}
                  </h3>
                </div>
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search plans"
                  className="input-field py-2 pl-9 text-sm"
                  disabled={!selectedOp}
                />
              </div>
            </div>

            {!selectedOp ? (
              <div className="theme-muted-block rounded-2xl px-4 py-12 text-center text-sm text-slate-500">
                Pick an operator first to unlock its plans.
              </div>
            ) : plansLoading ? (
              <div className="grid gap-3 md:grid-cols-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-36 rounded-2xl bg-surface-elevated shimmer-bg" />
                ))}
              </div>
            ) : filteredPlans.length === 0 ? (
              <EmptyState title="No plans found" icon="." />
            ) : (
              <div className="grid max-h-[32rem] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
                {filteredPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className={`rounded-[24px] border p-5 text-left transition-all ${
                      selectedPlan?.id === plan.id
                        ? 'border-amber-400/60 bg-amber-500/10 shadow-[0_16px_45px_rgba(245,158,11,0.14)]'
                        : 'border-surface-border bg-surface-card hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-2xl font-bold text-white">Rs {plan.price}</p>
                        <p className="mt-2 text-sm text-slate-300">{plan.description || 'Recharge plan'}</p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-surface-elevated px-3 py-1 text-xs font-semibold text-sky-300">
                        {plan.validity}
                      </span>
                    </div>
                    {selectedPlan?.id === plan.id && (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200">
                        <Check size={14} />
                        Selected for checkout
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="theme-cta-card card border border-emerald-400/15">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                <WalletCards size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Step 4</p>
                <h3 className="font-display text-xl font-bold text-white">Continue To Payment Setup</h3>
              </div>
            </div>

            <div className="space-y-3">
              <div className="theme-muted-block rounded-2xl px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Recharge Number</p>
                <p className="mt-2 text-base font-semibold text-white">{normalizedMobileNumber || '-'}</p>
              </div>
              <div className="theme-muted-block rounded-2xl px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Operator</p>
                <p className="mt-2 text-base font-semibold text-white">{selectedOp?.name || '-'}</p>
              </div>
              <div className="theme-muted-block rounded-2xl px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected Plan</p>
                <p className="mt-2 text-base font-semibold text-white">
                  {selectedPlan ? `Rs ${selectedPlan.price}` : '-'}
                </p>
                {selectedPlan && (
                  <p className="mt-1 text-sm text-slate-400">
                    {selectedPlan.description || `Plan #${selectedPlan.id}`} • {selectedPlan.validity}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!canContinue}
              onClick={() =>
                navigate('/recharge/payment', {
                  state: {
                    mobileNumber: normalizedMobileNumber,
                    selectedOp,
                    selectedPlan,
                  },
                })
              }
              className="btn-primary mt-6 flex w-full items-center justify-center gap-2 py-3 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Continue To Payment Setup
              <ArrowRight size={16} />
            </button>

            <p className="mt-3 text-sm text-slate-400">
              {canContinue
                ? ''
                : 'Complete the first three steps to unlock payment setup.'}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default RechargePage;
