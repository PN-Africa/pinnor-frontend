export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  background,
  iconBackground,
  accent,
}) {
  return (
    <article
      className={`min-h-[155px] rounded-[22px] border border-[#d5d5d5] p-5 ${background}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[16px] text-[#9a9a9a]">
            {title}
          </p>

          <p className="mt-2 text-[38px] font-bold leading-none text-[#777]">
            {value}
          </p>
        </div>

        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-[16px] ${iconBackground}`}
        >
          <Icon
            className={`size-6 ${accent}`}
            strokeWidth={1.8}
          />
        </div>
      </div>

      <p className={`mt-6 text-[14px] ${accent}`}>
        ↑&nbsp; {change}
      </p>
    </article>
  );
}
