import {
  DASHBOARD_CREDITS,
  DASHBOARD_STEPS,
} from "../constants/appConstants";

function DashboardPage({ analytics, isLive }) {
  const stats = [
    { label: "Total Slugs", value: analytics.totalSlugs },
    { label: "Last 7 Days", value: analytics.last7DaysCount },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-layout">
        <section className="dashboard-hero">
          <div className="dashboard-hero-copy">
            <div className="dashboard-badge">
              {isLive ? "Live Firebase Analytics" : "Local Preview Analytics"}
            </div>

            <h1 className="dashboard-title">LabTalk</h1>
            <p className="dashboard-description">
              Simple live code rooms powered by shareable slugs.
            </p>
          </div>
        </section>

        <section className="dashboard-stats">
          {stats.map((stat) => (
            <article key={stat.label} className="dashboard-card">
              <div className="dashboard-stat-label">{stat.label}</div>
              <div className="dashboard-stat-value">{stat.value}</div>
            </article>
          ))}
        </section>

        <section className="dashboard-panel">
          <h2 className="dashboard-panel-title">How To Use</h2>
          <div className="dashboard-steps">
            {DASHBOARD_STEPS.map((step, index) => (
              <div key={step} className="dashboard-step">
                <div className="dashboard-step-number">{index + 1}</div>
                <div className="dashboard-step-text">{step}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="dashboard-credits">
          Made by{" "}
          {DASHBOARD_CREDITS.map((credit, index) => (
            <span key={credit.href}>
              {index > 0 ? " " : ""}
              <a
                href={credit.href}
                target="_blank"
                rel="noopener noreferrer"
                className="dashboard-credit-link"
              >
                {credit.label}
              </a>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
