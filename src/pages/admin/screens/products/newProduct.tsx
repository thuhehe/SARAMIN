import { useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ACTIVATE_WITHIN_DEFAULT, CATALOG, PLACEMENTS, PRODUCT_TYPES, SLOT_CONTENT } from '@/pages/admin/data/products'
import type { ProductTypeId, SlotContent } from '@/pages/admin/data/products'
import { FLabel, LField, SelectField } from '@/pages/admin/ui/fields'

/* New / edit product as a PAGE, not a popup (SRM-2145, decided 13/12/2026).
   The popup had grown to 1,854 px of form in a 582 px frame: price and selling
   unit sat ~1,300 px apart and one "Identity" group held seven unrelated fields.
   The page keeps every field and rule — it only regroups them:
     left  — 1 Product type · 2 Basics · 3 Price & unit · 4 Validity · 5 per type
     right — Status · Trial · what prints on the quotation · summary (sticky)
   Below 1024 px the right column drops under the left one. */

/* Selling unit per type (SRM-2144). Required, and only the units that fit the
   type are offered. VI is what the e-invoice prints and never changes; EN is the
   small second line on the quotation and the PO. "Lần · time" was added 13/12 for
   services sold per run (an email send). No Tuần / Tháng: a Boosting product
   already carries its own number of days, so a time unit would say it twice. */
const UNITS: Record<ProductTypeId, { vi: string; en: string }[]> = {
  job: [{ vi: 'Tin', en: 'post' }, { vi: 'Gói', en: 'package' }],
  cv: [{ vi: 'Gói', en: 'package' }],
  placement: [{ vi: 'Slot', en: 'slot' }],
  service: [{ vi: 'Bài đăng', en: 'article' }, { vi: 'Lần', en: 'time' }, { vi: 'Gói', en: 'package' }],
}

/* The build's code prefixes. Boosting keeps PLB after the rename — two prefixes
   for one type would split every export and report. */
const CODE_PREFIX: Record<ProductTypeId, string> = { job: 'JOB', cv: 'SRC', placement: 'PLB', service: 'MSV' }

const TYPE_LINE: Record<ProductTypeId, string> = {
  job: 'Publishes a job ad. e.g. Basic · Distinction · Top Job · Hot job label',
  cv: 'Opens candidate CVs. e.g. Combo search 50 / 100 / 300 CV',
  placement: 'Books a display spot for a set number of days. e.g. Main banner · Featured company · Popup',
  service: 'Done by the Saramin team by hand. e.g. Fanpage post · Email marketing',
}

const SECTION_5: Record<ProductTypeId, string> = { job: 'Display', cv: 'CV access', placement: 'Booking', service: 'Delivery' }

const inputCls =
  'w-full rounded-md border border-line bg-surface px-3 py-2 text-[12.5px] outline-none placeholder:text-faint focus:border-brand'

/** A row of mutually exclusive buttons — replaces the big radio cards. */
function Seg<T extends string>({ value, options, onChange, full }: { value: T; options: readonly (readonly [T, ReactNode])[]; onChange: (v: T) => void; full?: boolean }) {
  return (
    <div role="radiogroup" className={cn('gap-1 rounded-lg bg-canvas p-1', full ? 'grid grid-cols-2 sm:grid-cols-4' : 'inline-flex flex-wrap')}>
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          onClick={() => onChange(id)}
          className={cn(
            'rounded-md px-3.5 py-1.5 text-[12px] font-medium transition-colors',
            value === id ? 'bg-surface text-brand shadow-sm ring-1 ring-brand' : 'text-muted hover:text-ink',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Card({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <h4 className="mb-4 flex items-center gap-2 text-[14px] font-semibold">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand">{n}</span>
        {title}
      </h4>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function Hint({ children, tone }: { children: ReactNode; tone?: 'error' }) {
  return <p className={cn('mt-1 text-[10.5px] leading-relaxed', tone === 'error' ? 'text-rose-600' : 'text-faint')}>{children}</p>
}

export function NewProductPage({ onClose }: { onClose: () => void }) {
  const [type, setTypeRaw] = useState<ProductTypeId>('job')
  const [role, setRole] = useState<'main' | 'addon'>('main')
  /* A Job-posting add-on is one of exactly two things: a LABEL on the job card, or
     a DISPLAY PLACEMENT that lifts the job into a premium block. */
  const [addonKind, setAddonKind] = useState<'label' | 'placement'>('label')
  const [badge, setBadge] = useState<'hot' | 'star'>('hot')
  const [unit, setUnit] = useState(UNITS.job[0].vi)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  /* The free tier, as built: price 0, and HQ may post it for any company with no PO
     and no quota. A STORED FLAG, never inferred from price. */
  const [free, setFree] = useState(false)
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Inactive')
  /* A trial SKU is quotable only inside a trial quotation — see the catalog note. */
  const [trial, setTrial] = useState(false)
  // T&C clause 4 default. Stored per product, not read from a global setting.
  const [activate, setActivate] = useState(String(ACTIVATE_WITHIN_DEFAULT))
  const [amount, setAmount] = useState('50')
  const [content, setContent] = useState<SlotContent>('banner')
  const [triedSave, setTriedSave] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)

  /* Changing type resets what only made sense for the old one: the unit jumps to
     the new type's default, and anything but Job posting is always Main. */
  const setType = (t: ProductTypeId) => {
    setTypeRaw(t)
    setUnit(UNITS[t][0].vi)
    if (t !== 'job') setRole('main')
  }

  const jobAddon = type === 'job' && role === 'addon'
  const typeLabel = PRODUCT_TYPES.find((t) => t.id === type)?.label ?? ''
  const units = UNITS[type]
  const unitEn = units.find((u) => u.vi === unit)?.en ?? ''

  const code = name.trim()
    ? `${CODE_PREFIX[type]} - ${name.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9 ]+/g, '').replace(/\s+/g, ' ').toUpperCase()}`
    : ''

  const priceNum = free ? 0 : Number(price.replace(/\D/g, ''))
  const amountNum = Number(amount.replace(/\D/g, ''))
  const perCv = priceNum > 0 && amountNum > 0 ? Math.round(priceNum / amountNum) : null
  const vnd = (n: number) => n.toLocaleString('vi-VN')

  const nameMissing = !name.trim()
  // An Active product needs a price; the free tier is the exception — it is never sold.
  const priceMissing = status === 'Active' && !free && !priceNum
  const unitMissing = !unit
  const dirty = !!name.trim() || !!price || type !== 'job' || role !== 'main' || free || trial

  const leave = () => (dirty ? setConfirmLeave(true) : onClose())
  const save = () => {
    setTriedSave(true)
    if (nameMissing || priceMissing || unitMissing) return
    onClose()
  }

  const actions = (
    <div className="flex shrink-0 items-center gap-2">
      <button onClick={leave} className="rounded-lg border border-line bg-surface px-4 py-2 text-[13px] font-medium text-muted hover:border-ink/40">Cancel</button>
      <button onClick={save} className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90">Save product</button>
    </div>
  )

  return (
    <div className="min-h-full bg-canvas/40 p-5">
      <p className="text-[11.5px] text-muted">
        Product settings / <button onClick={leave} className="text-brand hover:underline">Products</button> / New product
      </p>

      {/* Title row stays in view while scrolling — Save is never three screens away. */}
      <div className="sticky top-0 z-10 -mx-5 mb-4 flex items-end justify-between gap-3 bg-canvas/95 px-5 pb-3 pt-2 backdrop-blur">
        <div>
          <button onClick={leave} className="text-[12px] font-medium text-brand hover:underline">← Back to products</button>
          <h3 className="text-[22px] font-bold leading-tight">New product</h3>
          <p className="text-[11.5px] text-muted">Fields marked <span className="text-rose-500">*</span> are required. Address: /system/products/new</p>
        </div>
        {actions}
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-4">
          {/* 1 · Product type ─────────────────────────────────────────────── */}
          <Card n={1} title="Product type">
            <div>
              <FLabel req>Type</FLabel>
              <Seg full value={type} onChange={setType} options={PRODUCT_TYPES.map((t) => [t.id, t.label] as const)} />
              <Hint>{TYPE_LINE[type]}</Hint>
            </div>

            {/* Add-on exists only for Job posting (SRM-2144). For the other three
                the control is gone rather than disabled — there is nothing to pick. */}
            {type === 'job' ? (
              <>
                <div>
                  <FLabel req>Sold as</FLabel>
                  <Seg value={role} onChange={setRole} options={[['main', 'Main'], ['addon', 'Add-on']] as const} />
                  <Hint>
                    {role === 'main'
                      ? 'Sold on its own: a job posting tier.'
                      : 'Bought on top of a job posting — a label on the job, or a better spot on the site. Quotable on its own line.'}
                  </Hint>
                </div>
                {jobAddon && (
                  <div className="flex flex-wrap gap-x-6 gap-y-3">
                    <div>
                      <FLabel req>Add-on type</FLabel>
                      <Seg value={addonKind} onChange={setAddonKind} options={[['label', 'Label'], ['placement', 'Display placement']] as const} />
                    </div>
                    {addonKind === 'label' && (
                      <div>
                        <FLabel req>Label</FLabel>
                        <Seg value={badge} onChange={setBadge} options={[['hot', 'Hot job'], ['star', 'Super star']] as const} />
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="rounded-md bg-canvas/70 px-3 py-2 text-[11.5px] text-muted">Always sold on its own (Main). Add-ons exist only for Job posting.</p>
            )}
          </Card>

          {/* 2 · Basics ───────────────────────────────────────────────────── */}
          <Card n={2} title="Basics">
            <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
              <div>
                <FLabel req>Name</FLabel>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tin Top Job" className={cn(inputCls, triedSave && nameMissing && 'border-rose-400')} />
                {triedSave && nameMissing && <Hint tone="error">Enter a product name</Hint>}
              </div>
              <div>
                <FLabel>Product code</FLabel>
                <div className="min-h-[36px] rounded-md border border-dashed border-line bg-canvas/50 px-3 py-2 font-mono text-[12px] text-ink/70">
                  {code || <span className="text-faint">{CODE_PREFIX[type]} - …</span>}
                </div>
                <Hint>Made from type + name. Fixed once saved — quotations, orders and invoices reference it.</Hint>
              </div>
            </div>
            {/* The only translated field: it prints on the quotation and the PO.
                Two boxes side by side instead of a VI / EN tab, so a missing English
                text is visible without clicking. */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FLabel req>Description — Vietnamese</FLabel>
                <textarea rows={3} placeholder="In trên báo giá và PO — danh sách quyền lợi" className={cn(inputCls, 'resize-y')} />
              </div>
              <div>
                <FLabel req>Description — English</FLabel>
                <textarea rows={3} placeholder="Printed on the quotation and PO — the benefit list" className={cn(inputCls, 'resize-y')} />
              </div>
            </div>
          </Card>

          {/* 3 · Price & unit ─────────────────────────────────────────────── */}
          <Card n={3} title="Price & unit">
            {/* Price and unit on one row: together they ARE the quotation line —
                "13.800.000 đ per Tin". In the popup they sat ~1,300 px apart. */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FLabel req={!free}>Price (đ)</FLabel>
                <input
                  value={free ? '0' : price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={free}
                  inputMode="numeric"
                  placeholder="13800000"
                  className={cn(inputCls, 'disabled:bg-canvas/60 disabled:text-muted', triedSave && priceMissing && 'border-rose-400')}
                />
                {triedSave && priceMissing
                  ? <Hint tone="error">An Active product needs a price</Hint>
                  : <Hint>{priceNum > 0 ? `${vnd(priceNum)} đ · ` : ''}The list price. A quotation may discount from it.</Hint>}
              </div>
              <div>
                <FLabel req>per · Selling unit</FLabel>
                <div role="radiogroup" className="flex flex-wrap gap-1.5">
                  {units.map((u) => (
                    <button
                      key={u.vi}
                      type="button"
                      role="radio"
                      aria-checked={unit === u.vi}
                      onClick={() => setUnit(u.vi)}
                      className={cn(
                        'rounded-md border px-3 py-1.5 text-[12px] transition-colors',
                        unit === u.vi ? 'border-brand bg-brand-soft text-brand' : 'border-line text-ink hover:border-ink/30',
                      )}
                    >
                      <b className="font-semibold">{u.vi}</b> <span className={unit === u.vi ? 'text-brand/80' : 'text-muted'}>· {u.en}</span>
                    </button>
                  ))}
                </div>
                {triedSave && unitMissing
                  ? <Hint tone="error">Pick a selling unit</Hint>
                  : <Hint>{units.length === 1 ? `The only unit for ${typeLabel}.` : `Only the units that fit ${typeLabel} are offered.`}</Hint>}
              </div>
            </div>
            {type === 'cv' && (
              <p className="rounded-md bg-canvas/70 px-3 py-2 text-[11px] text-muted">
                Average per CV: <b className="text-ink/80">{perCv ? `~${vnd(perCv)} đ / CV` : '— enter price and amount'}</b> — computed, never typed.
              </p>
            )}
            <label className="flex cursor-pointer items-start gap-2.5 text-[12px]">
              <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <span className={cn('font-medium', free ? 'text-brand' : 'text-ink')}>Free product</span>
                <span className="text-muted"> — price 0; HQ can post it for any company without an order.</span>
              </span>
            </label>
          </Card>

          {/* 4 · Validity ─────────────────────────────────────────────────── */}
          <Card n={4} title="Validity">
            {type === 'cv' ? (
              <div className="max-w-sm">
                <LField label="Validity" req value="30 days" select hint="Runs from the day someone presses Kích hoạt. 30 or 90 days." />
                <Hint>No “Must be used within” here: a CV pack must be activated within 12 months of the invoice (3 for a trial), fixed by T&amp;C §4.</Hint>
              </div>
            ) : (
              <div className="max-w-sm">
                <FLabel req>Must be used within</FLabel>
                <select value={activate} onChange={(e) => setActivate(e.target.value)} className={cn(inputCls, 'cursor-pointer')}>
                  {[3, 6, 12, 18, 24].map((m) => (
                    <option key={m} value={m}>{m} months{m === ACTIVATE_WITHIN_DEFAULT ? ' — default' : ''}</option>
                  ))}
                </select>
                <Hint>Counted from the invoice date. Unused quota expires after this.</Hint>
              </div>
            )}
          </Card>

          {/* 5 · per type ─────────────────────────────────────────────────── */}
          <Card n={5} title={SECTION_5[type]}>
            {type === 'job' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <LField label="Display duration (days)" req value={jobAddon ? '10' : '30'} />
                {/* Refresh cadence belongs to the tier that owns the job; an add-on
                    only enhances it for its own duration. */}
                {!jobAddon && <LField label="Auto-refresh" value="No auto-refresh" select />}
              </div>
            )}

            {type === 'job' && !jobAddon && (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <FLabel req>Ladder position</FLabel>
                  <span className="mb-1 text-[11.5px] text-muted">Not placed yet</span>
                  <button type="button" className="mb-1 rounded-md border border-line px-2.5 py-1 text-[11.5px] font-medium hover:border-ink/30">Choose position</button>
                </div>
                {/* There is no separate tier screen: THIS product is the tier
                    definition, so what Top Job grants is defined here only. */}
                <div>
                  <FLabel>Placement slots<span className="ml-1 font-normal text-faint">where the job appears, and for how much of its display window</span></FLabel>
                  <div className="space-y-1.5">
                    {PLACEMENTS.filter((x) => x.route !== 'booked').map((x, i) => {
                      const on = i < 4
                      return (
                        <div key={x.id} className={cn('flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5', on ? 'border-brand bg-brand-soft' : 'border-line')}>
                          <span className={cn('grid h-3.5 w-3.5 shrink-0 place-items-center rounded border', on ? 'border-brand bg-brand text-white' : 'border-line')}>{on && <span className="text-[9px] leading-none">✓</span>}</span>
                          <span className="min-w-0 flex-1">
                            <span className={cn('block truncate text-[12px]', on ? 'font-medium text-brand' : 'text-ink/70')}>{x.name}</span>
                            <span className="block text-[10px] text-faint">{x.page} · {x.shown}</span>
                          </span>
                          {on && (
                            <select defaultValue={x.id === 'home-super-hot' ? '10' : 'full'} className="shrink-0 rounded border border-line bg-surface px-1.5 py-1 text-[10.5px] text-ink/80 outline-none focus:border-brand">
                              <option value="full">Whole display window</option>
                              <option value="5">First 5 days</option>
                              <option value="7">First 7 days</option>
                              <option value="10">First 10 days</option>
                              <option value="15">First 15 days</option>
                            </select>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <FLabel>Includes<span className="ml-1 font-normal text-faint">add-ons and services given with this product — the customer sees one line</span></FLabel>
                  <div className="space-y-1.5">
                    {CATALOG.filter((c) => c.type === 'Manual service' || (c.type === 'Job posting' && c.role === 'Add-on')).slice(0, 5).map((c, i) => {
                      const on = i < 2
                      return (
                        <div key={c.sku} className={cn('flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5', on ? 'border-brand bg-brand-soft' : 'border-line')}>
                          <span className={cn('grid h-3.5 w-3.5 shrink-0 place-items-center rounded border', on ? 'border-brand bg-brand text-white' : 'border-line')}>{on && <span className="text-[9px] leading-none">✓</span>}</span>
                          <span className="min-w-0 flex-1">
                            <span className={cn('block truncate text-[12px]', on ? 'font-medium text-brand' : 'text-ink/70')}>{c.name}</span>
                            <span className="block text-[10px] text-faint">{c.type} · sold separately at {c.price.replace(' ⓒ', '')}</span>
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </>
            )}

            {jobAddon && addonKind === 'placement' && (
              <div>
                <FLabel req>Placement slot<span className="ml-1 font-normal text-faint">only slots with a premium block for add-ons</span></FLabel>
                <div className="space-y-1.5">
                  {PLACEMENTS.filter((x) => x.route === 'both').map((x, i) => {
                    const on = i === 0
                    return (
                      <div key={x.id} className={cn('flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5', on ? 'border-brand bg-brand-soft' : 'border-line')}>
                        <span className={cn('grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border', on ? 'border-brand' : 'border-line')}>{on && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}</span>
                        <span className="min-w-0 flex-1">
                          <span className={cn('block truncate text-[12px]', on ? 'font-medium text-brand' : 'text-ink/70')}>{x.name}</span>
                          <span className="block text-[10px] text-faint">{x.page} · {x.cap}</span>
                        </span>
                      </div>
                    )
                  })}
                </div>
                <Hint>Premium positions are finite (4–5 fixed spots) — selling this add-on goes through the same free-spot check as a booking.</Hint>
              </div>
            )}

            {type === 'placement' && (
              <>
                {/* From the Placements registry — the same list the jobseeker site
                    renders, so a sale cannot invent a slot. */}
                <SelectField
                  label="Placement slot"
                  req
                  value={`${PLACEMENTS[0].name} — ${PLACEMENTS[0].page} (${PLACEMENTS[0].size})`}
                  options={PLACEMENTS.filter((p) => p.route !== 'tier').map((p) => `${p.name} — ${p.page} (${p.size})`)}
                  extra={<span className="ml-1 font-normal text-faint">— tier-driven areas are excluded; they aren’t bookable</span>}
                />
                <div>
                  <FLabel req>What fills the slot</FLabel>
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {(Object.keys(SLOT_CONTENT) as SlotContent[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setContent(c)}
                        className={cn('rounded-lg border px-2.5 py-1.5 text-left transition-colors', content === c ? 'border-brand bg-brand-soft' : 'border-line hover:border-ink/30')}
                      >
                        <span className={cn('block text-[11.5px] font-medium', content === c ? 'text-brand' : 'text-ink')}>{SLOT_CONTENT[c].vi}</span>
                        <span className="block text-[10px] leading-tight text-faint">{SLOT_CONTENT[c].needs}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <LField label="Display duration (days)" req value="10" select />
                  <LField label="Slots consumed" value="1 of 6 in rotation" />
                </div>
              </>
            )}

            {type === 'cv' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FLabel req>CVs unlocked</FLabel>
                  <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder="50" className={inputCls} />
                  <Hint>How many CVs one purchase opens.</Hint>
                </div>
              </div>
            )}

            {type === 'service' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <LField label="Quantity" req value="1" />
                  {/* Was "Unit" — renamed so it is not mistaken for the selling unit
                      above. This one is how the ops team counts the work. */}
                  <LField label="Delivered as" req value="bài" select hint="How the ops team counts the work: bài · email · lần. Was “Unit”." />
                </div>
                <p className="rounded-md bg-brand-soft px-3 py-2 text-[11px] leading-relaxed text-brand">
                  Paying this does <b>not</b> grant quota. It opens a task for the ops team, which needs proof of delivery before the line counts as done.
                </p>
              </>
            )}
          </Card>

          <div className="flex justify-end pb-2">{actions}</div>
        </div>

        {/* Right column ─────────────────────────────────────────────────────── */}
        <aside className="w-full space-y-4 lg:sticky lg:top-24 lg:w-[330px] lg:shrink-0">
          <section className="rounded-xl border border-line bg-surface p-4">
            <h4 className="mb-2.5 text-[13.5px] font-semibold">Status</h4>
            <Seg value={status} onChange={setStatus} options={[['Active', 'Active'], ['Inactive', 'Inactive']] as const} />
            <Hint>{status === 'Active' ? 'Can be quoted and ordered.' : 'Hidden from quotations. Past orders still resolve.'}</Hint>
            <label className="mt-3 flex cursor-pointer items-start gap-2 border-t border-line-soft pt-3 text-[12px]">
              <input type="checkbox" checked={trial} onChange={(e) => setTrial(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <span className={cn('font-medium', trial ? 'text-brand' : 'text-ink')}>Trial product</span>
                <span className="block text-[10.5px] text-muted">{trial ? 'Shown ONLY in a Trial-package quotation.' : 'Shown in every quotation except Trial-package ones.'}</span>
              </span>
            </label>
          </section>

          {/* What prints on the quotation, PO and invoice — the reason the unit is
              required: a missing unit printed "—" on 54 of 128 staging products. */}
          <section className="rounded-xl border border-line bg-surface p-4">
            <h4 className="mb-2.5 text-[13.5px] font-semibold">On the quotation</h4>
            <div className="overflow-hidden rounded-lg border border-line">
              <div className="grid grid-cols-[1.3fr_1fr_1.1fr] bg-canvas/60 px-2.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-wide text-muted">
                <span>Dịch vụ</span>
                <span className="whitespace-nowrap">Đơn vị tính</span>
                <span className="text-right">Đơn giá</span>
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1.1fr] items-start px-2.5 py-2 text-[11.5px]">
                <span className={cn('min-w-0 break-words', !name.trim() && 'text-faint')}>{name.trim() || 'Product name'}</span>
                <span>
                  {unit || '—'}
                  {unitEn && <span className="block text-[9.5px] text-muted">{unitEn}</span>}
                </span>
                <span className="whitespace-nowrap text-right font-semibold">{priceNum ? `${vnd(priceNum)} đ` : free ? '0 đ' : '—'}</span>
              </div>
            </div>
            <Hint>Same words print on the quotation, PO and invoice.</Hint>
          </section>

          <section className="rounded-xl border border-line bg-surface p-4 text-[12px]">
            <h4 className="mb-2 text-[13.5px] font-semibold">Summary</h4>
            {([
              ['Type', typeLabel],
              ['Sold as', jobAddon ? `Add-on · ${addonKind === 'label' ? (badge === 'hot' ? 'Hot job label' : 'Super star label') : 'Display placement'}` : 'Main'],
              ['Code', code || '—'],
            ] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-1">
                <span className="text-muted">{k}</span>
                <span className="text-right font-medium">{v}</span>
              </div>
            ))}
          </section>
        </aside>
      </div>

      {/* Leaving with unsaved changes asks first — the popup never needed this,
          the page does (SRM-2145). */}
      {confirmLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-[380px] rounded-xl border border-line bg-surface p-5 shadow-2xl">
            <p className="text-[14px] font-semibold">Discard changes?</p>
            <p className="mt-1 text-[12px] text-muted">This product hasn’t been saved. Leaving now loses what you entered.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setConfirmLeave(false)} className="rounded-lg border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-muted hover:border-ink/40">Keep editing</button>
              <button onClick={onClose} className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90">Discard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
