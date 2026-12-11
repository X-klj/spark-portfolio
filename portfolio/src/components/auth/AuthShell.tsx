import type { ReactNode } from "react";

type AuthShellProps = {
  label: string;
  title: ReactNode;
  lede: string;
  panelLabel: string;
  meta: Array<[string, string]>;
  children: ReactNode;
};

export function AuthShell({ label, title, lede, panelLabel, meta, children }: AuthShellProps) {
  return (
    <div className="view">
      <div className="wrap auth-page">
        <aside className="auth-page__intro">
          <p className="eyebrow">{label}</p>
          <h1 className="auth-page__title" id="view-title">
            {title}
          </h1>
          <p className="auth-page__lede">{lede}</p>
          <dl className="auth-page__meta">
            {meta.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="auth-page__foot">
            <span>Image · Moving Image · Series</span>
            <span>HttpOnly session / QQ Mail</span>
          </p>
        </aside>

        <section className="auth-page__panel" aria-label={panelLabel}>
          {children}
        </section>
      </div>
    </div>
  );
}
