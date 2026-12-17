interface CustomerPageScaffoldProps {
  title: string
  description: string
}

function CustomerPageScaffold({ title, description }: CustomerPageScaffoldProps) {
  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Customer functionality for this page has not been implemented yet.
      </p>
    </section>
  )
}

export default CustomerPageScaffold
