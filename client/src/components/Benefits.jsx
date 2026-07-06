import { Package, ShieldCheck, Tags } from 'lucide-react'

export default function Benefits() {
  return (
    <section id="ventajas" className="benefits">
      <div><Package /><h3>Stock real</h3><p>Disponibilidad actualizada.</p></div>
      <div><ShieldCheck /><h3>Compra confiable</h3><p>Productos seleccionados.</p></div>
      <div><Tags /><h3>Precios claros</h3><p>Sin sorpresas al comprar.</p></div>
    </section>
  )
}
