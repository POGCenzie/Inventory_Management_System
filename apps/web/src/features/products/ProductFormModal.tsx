import { useMemo, useState } from 'react'
import { Plus, Trash2, WandSparkles } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { showSuccess } from '../../lib/alerts'

interface ProductFormModalProps {
  open: boolean
  onClose: () => void
}

interface VariantAxis {
  name: string
  values: string
}

export function ProductFormModal({ open, onClose }: ProductFormModalProps) {
  const [step, setStep] = useState(1)
  const [axes, setAxes] = useState<VariantAxis[]>([
    { name: 'Color', values: 'Black, Navy, White' },
    { name: 'Size', values: 'S, M, L' },
  ])

  const variants = useMemo(() => {
    const combinations = axes.reduce<string[][]>((result, axis) => {
      const values = axis.values.split(',').map(value => value.trim()).filter(Boolean)
      return result.flatMap(existing => values.map(value => [...existing, value]))
    }, [[]])
    return combinations.slice(0, 24)
  }, [axes])

  const close = () => {
    setStep(1)
    onClose()
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    close()
    void showSuccess('Catalog item added', `${variants.length} SKU${variants.length === 1 ? '' : 's'} created successfully.`)
  }

  return (
    <Modal open={open} onClose={close} title="Create catalog item" description="Define the product family, variants and inventory rules.">
      <div className="flex border-b px-6">
        {['General', 'Variants', 'UoM & planning'].map((label, index) => (
          <button key={label} onClick={() => setStep(index + 1)} className={`relative px-4 py-3 text-[10px] font-bold ${step === index + 1 ? 'text-brand' : 'text-slate-400'}`}>
            <span className="mr-2 font-mono text-[8px]">0{index + 1}</span>{label}
            {step === index + 1 && <i className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-brand" />}
          </button>
        ))}
      </div>

      <form className="p-6" onSubmit={submit}>
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="field-label">Product name</span><input className="field" placeholder="e.g. Aero Performance Tee" required /></label>
            <label><span className="field-label">SKU prefix</span><input className="field font-mono" placeholder="AP-1001" required /></label>
            <label><span className="field-label">Category</span><select className="field"><option>Apparel</option><option>Food & beverage</option><option>Electronics</option><option>Medical</option></select></label>
            <label><span className="field-label">Brand</span><select className="field"><option>Arc Supply Co.</option><option>Nova Foods</option><option>Unbranded</option></select></label>
            <label><span className="field-label">Tracking mode</span><select className="field"><option>None</option><option>Lot / batch</option><option>Serial number</option></select></label>
            <label className="sm:col-span-2"><span className="field-label">Description</span><textarea className="min-h-24 w-full rounded-lg border p-3 text-xs outline-none focus:border-brand focus:ring-2 focus:ring-brand/10" placeholder="Internal product description…" /></label>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="mb-5 flex items-center justify-between"><div><h3 className="text-sm font-bold">Variant axes</h3><p className="mt-1 text-[10px] text-slate-500">Comma-separate options; combinations generate automatically.</p></div><span className="rounded-md bg-violet-50 px-2 py-1 text-[9px] font-bold text-violet-700">{variants.length} variants</span></div>
            <div className="space-y-3">
              {axes.map((axis, index) => (
                <div className="grid grid-cols-[130px_1fr_36px] gap-2" key={index}>
                  <input className="field" value={axis.name} onChange={event => setAxes(current => current.map((item, i) => i === index ? { ...item, name: event.target.value } : item))} />
                  <input className="field" value={axis.values} onChange={event => setAxes(current => current.map((item, i) => i === index ? { ...item, values: event.target.value } : item))} />
                  <button type="button" className="icon-button border" onClick={() => setAxes(current => current.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
            <button type="button" className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-brand" onClick={() => setAxes(current => [...current, { name: '', values: '' }])}><Plus size={14} /> Add variant axis</button>
            <div className="mt-5 rounded-xl border bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold"><WandSparkles size={15} className="text-violet-600" /> Generated combinations</div>
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">{variants.map((variant, index) => <span className="rounded border bg-white px-2 py-1 text-[9px]" key={index}>{variant.join(' · ')}</span>)}</div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="field-label">Base UoM</span><select className="field"><option>Each (EA)</option><option>Box</option><option>Case</option><option>Kilogram</option></select></label>
            <label><span className="field-label">Purchase UoM</span><select className="field"><option>Case</option><option>Pallet</option><option>Each</option></select></label>
            <label><span className="field-label">Conversion</span><div className="flex items-center gap-2"><input className="field" defaultValue="1" /><span className="text-[10px] text-slate-400">case =</span><input className="field" defaultValue="24" /><span className="text-[10px] text-slate-400">EA</span></div></label>
            <label><span className="field-label">Costing method</span><select className="field"><option>Weighted average</option><option>FIFO</option><option>Standard cost</option><option>Specific identification</option></select></label>
            <label><span className="field-label">Safety stock</span><input className="field" type="number" defaultValue="40" /></label>
            <label><span className="field-label">Reorder point</span><input className="field" type="number" defaultValue="80" /></label>
            <label><span className="field-label">Minimum level</span><input className="field" type="number" defaultValue="24" /></label>
            <label><span className="field-label">Maximum level</span><input className="field" type="number" defaultValue="500" /></label>
          </div>
        )}

        <footer className="mt-7 flex items-center justify-between border-t pt-5">
          <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
          <div className="flex gap-2">
            {step > 1 && <button type="button" className="btn-secondary" onClick={() => setStep(current => current - 1)}>Back</button>}
            {step < 3 ? <button type="button" className="btn-primary" onClick={() => setStep(current => current + 1)}>Continue</button> : <button className="btn-primary" type="submit">Create {variants.length} SKUs</button>}
          </div>
        </footer>
      </form>
    </Modal>
  )
}
