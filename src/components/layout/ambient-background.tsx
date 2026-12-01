/**
 * لایه‌ی پس‌زمینه‌ی سراسری سایت: پاشش رنگ‌های ثابت لوگوی رولچی.
 * هیچ محاسبه یا انیمیشن اسکرول ندارد تا صفحه روان بماند؛
 * محتوا روی این لایه در قاب‌های شیشه‌ای (glass) می‌نشیند.
 */
export function AmbientBackground() {
  return (
    <div className="ambient-stage" aria-hidden>
      <div className="ambient-layer">
        <span className="ambient-flare" />

        <span className="ambient-orb ambient-orb-1" />
        <span className="ambient-orb ambient-orb-2" />
        <span className="ambient-orb ambient-orb-3" />
        <span className="ambient-orb ambient-orb-4" />
        <span className="ambient-orb ambient-orb-5" />
        <span className="ambient-orb ambient-orb-6" />
        <span className="ambient-orb ambient-orb-7" />
        <span className="ambient-orb ambient-orb-8" />
        <span className="ambient-orb ambient-orb-9" />

        <span className="ambient-splatter ambient-splatter-a" />
        <span className="ambient-splatter ambient-splatter-b" />
        <span className="ambient-splatter ambient-splatter-c" />

        <span className="ambient-veil" />
        <span className="ambient-grain" />
      </div>
    </div>
  );
}
