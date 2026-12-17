/** Big page title that sits on the coloured portal background, above the white panel. */
export function PortalTitle({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="m-ptitle flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 pt-7 pb-6 xl:pt-11 xl:pb-[30px]">
      <div className="min-w-0 max-w-full">
        <h1 className="m-h2">{title}</h1>
        {sub && <p className="m-0 mt-2 text-[17px] font-medium leading-[1.5]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
