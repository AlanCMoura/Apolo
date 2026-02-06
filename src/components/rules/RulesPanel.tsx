import { useState } from 'react';
import SectionHeader from '../ui/SectionHeader';
import { sampleRules } from '../../lib/sampleData';
import type { CategoryRule } from '../../types/finance';

const initialRuleState = {
  pattern: '',
  category: '',
};

function RulesPanel() {
  const [rules, setRules] = useState<CategoryRule[]>(sampleRules);
  const [form, setForm] = useState(initialRuleState);

  const handleAddRule = () => {
    if (!form.pattern || !form.category) {
      return;
    }
    const newRule: CategoryRule = {
      id: `rule-${Date.now()}`,
      pattern: form.pattern.toUpperCase(),
      category: form.category,
      confidence: 0.6,
      matches: 0,
      active: true,
    };
    setRules((prev) => [newRule, ...prev]);
    setForm(initialRuleState);
  };

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === id ? { ...rule, active: !rule.active } : rule
      )
    );
  };

  return (
    <section className="space-y-6">
      <SectionHeader
        title="Smart Categorization"
        description="Regras deterministicas para classificar lancamentos automaticamente."
      />

      <div className="panel grid gap-4 p-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-3">
          <p className="eyebrow">Nova regra</p>
          <input
            className="input-field w-full"
            placeholder="Termos do extrato (ex: AMAZON|AWS)"
            value={form.pattern}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, pattern: event.target.value }))
            }
          />
          <input
            className="input-field w-full"
            placeholder="Categoria destino"
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, category: event.target.value }))
            }
          />
          <button
            type="button"
            onClick={handleAddRule}
            className="btn-primary w-full"
          >
            Salvar regra
          </button>
        </div>

        <div className="space-y-3">
          <p className="eyebrow">Regras ativas</p>
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="panel-soft flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color:var(--border)] p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    {rule.category}
                  </p>
                  <p className="text-xs text-muted">{rule.pattern}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="pill-accent">
                    {Math.round(rule.confidence * 100)}%
                  </span>
                  <span className="text-xs text-muted">
                    {rule.matches} ocorrencias
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleRule(rule.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      rule.active
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'border border-[color:var(--border)] text-muted'
                    }`}
                  >
                    {rule.active ? 'Ativa' : 'Inativa'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RulesPanel;
