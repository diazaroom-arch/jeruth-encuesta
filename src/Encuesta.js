import { useState } from 'react'
import { supabase } from './supabase'
import './Encuesta.css'

const EMPRESAS = [
  'Tandem',
  'Sinercorp',
  'Samitex',
  'Panorama Outsourcing',
  'Lukers',
  'Texcorp',
  'Éli',
  'Up grade',
  'Llave en mano',
  'Primatex',
  'Global',
  'Luxcorp',
]

const ESTATUS_OPCIONES = ['Idea inicial', 'En planificación', 'En desarrollo', 'Ya implementado']

function emptyIniciativa() {
  return { nombre: '', objetivo: '', estatus: '' }
}

export default function Encuesta() {
  const [nombre, setNombre] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [empresaOtra, setEmpresaOtra] = useState('')
  const [iniciativas, setIniciativas] = useState([emptyIniciativa(), emptyIniciativa(), emptyIniciativa()])
  const [comentarios, setComentarios] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [formError, setFormError] = useState('')

  function updateIniciativa(index, field, value) {
    setIniciativas(prev => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)))
  }

  function addIniciativa() {
    setIniciativas(prev => [...prev, emptyIniciativa()])
  }

  function removeIniciativa(index) {
    setIniciativas(prev => prev.filter((_, i) => i !== index))
  }

  function validate() {
    const errs = {}
    if (nombre.trim().length < 3) errs.nombre = true
    if (!empresa) errs.empresa = true
    if (empresa === 'Otras' && !empresaOtra.trim()) errs.empresaOtra = true

    const rows = {}
    let anyFilled = false
    iniciativas.forEach((it, i) => {
      const touched = it.nombre.trim() || it.objetivo.trim() || it.estatus
      if (!touched) return
      anyFilled = true
      const re = {}
      if (!it.nombre.trim()) re.nombre = true
      if (!it.objetivo.trim()) re.objetivo = true
      if (!it.estatus) re.estatus = true
      if (Object.keys(re).length) rows[i] = re
    })
    if (!anyFilled) errs.sinIniciativas = true
    if (Object.keys(rows).length) errs.rows = rows

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!validate()) {
      setFormError('Revisa los campos marcados antes de enviar.')
      return
    }
    setLoading(true)

    const iniciativasValidas = iniciativas
      .filter(it => it.nombre.trim() || it.objetivo.trim() || it.estatus)
      .map(it => ({ nombre: it.nombre.trim(), objetivo: it.objetivo.trim(), estatus: it.estatus }))

    const { error: err } = await supabase.from('respuestas_encuesta').insert([{
      nombre: nombre.trim(),
      empresa: empresa === 'Otras' ? (empresaOtra.trim() || 'Otras') : empresa,
      iniciativas: iniciativasValidas,
      comentarios: comentarios.trim(),
    }])

    setLoading(false)
    if (err) { setFormError('Hubo un error al enviar. Intenta nuevamente.'); return }
    setEnviado(true)
  }

  if (enviado) {
    return (
      <div className="enc-page">
        <div className="enc-shell enc-shell--success">
          <div className="enc-success-mark">✓</div>
          <h2 className="enc-success-title">Respuesta registrada</h2>
          <p className="enc-success-text">
            Gracias por compartir tu(s) iniciativa(s). El área de Organización y Métodos revisará tu aporte y se
            pondrá en contacto si es necesario.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="enc-page">
      <form className="enc-shell" onSubmit={handleSubmit} noValidate>
        <div className="enc-head">
          <div className="enc-head-text">
            <div className="enc-eyebrow">Corporación Jeruth · Digitalización</div>
            <h1 className="enc-title">Mapeo de Iniciativas de Tecnología y Automatización</h1>
            <p className="enc-lede">
              Censo de Iniciativas Tech &amp; Automatización. Esta información nos permite tener visibilidad
              centralizada de los proyectos digitales en curso o planificados en cada unidad de negocio.
            </p>
            <p className="enc-required-note"><span>*</span> Campo obligatorio</p>
          </div>
          <img className="enc-logo-img" src="/logo-jeruth-white.png" alt="Corporación Jeruth" />
        </div>

        {/* SECCIÓN 1 */}
        <div className="enc-section">
          <p className="enc-section-title">1 · Datos del colaborador</p>
          <p className="enc-section-sub">Usaremos esto únicamente para dar seguimiento a la iniciativa reportada.</p>

          <div className={`enc-field ${errors.nombre ? 'is-invalid' : ''}`}>
            <label className="enc-label">¿Cuál es tu nombre completo?<span className="enc-req">*</span></label>
            <input
              className="enc-input"
              type="text"
              placeholder="Escriba su respuesta"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
            />
            {errors.nombre && <p className="enc-error-msg">Ingresa tu nombre completo.</p>}
          </div>

          <div className={`enc-field ${errors.empresa ? 'is-invalid' : ''}`}>
            <label className="enc-label">¿A qué unidad de negocio perteneces?<span className="enc-req">*</span></label>
            <div className="enc-choice-grid">
              {EMPRESAS.map(op => (
                <label key={op} className={`enc-choice ${empresa === op ? 'is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="empresa"
                    value={op}
                    checked={empresa === op}
                    onChange={() => setEmpresa(op)}
                  />
                  <span>{op}</span>
                </label>
              ))}
              <label className={`enc-choice ${empresa === 'Otras' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="empresa"
                  value="Otras"
                  checked={empresa === 'Otras'}
                  onChange={() => setEmpresa('Otras')}
                />
                <span>Otras</span>
              </label>
            </div>
            {empresa === 'Otras' && (
              <input
                className="enc-input"
                style={{ marginTop: 10 }}
                type="text"
                placeholder="Especifica la unidad"
                value={empresaOtra}
                onChange={e => setEmpresaOtra(e.target.value)}
              />
            )}
            {errors.empresa && <p className="enc-error-msg">Selecciona una unidad de negocio.</p>}
            {errors.empresaOtra && <p className="enc-error-msg">Especifica el nombre de la unidad.</p>}
          </div>
        </div>

        {/* SECCIÓN 2 */}
        <div className="enc-section">
          <p className="enc-section-title">2 · Tu(s) iniciativa(s)</p>
          <p className="enc-section-sub">
            Cuéntanos qué iniciativas de tecnología o automatización tienes en mente para tu área — sin importar
            si son sencillas o complejas, o si aún están en una idea inicial. Registra cada una en una fila; puedes
            agregar más de una si lo necesitas.
          </p>

          {errors.sinIniciativas && (
            <p className="enc-error-msg" style={{ marginBottom: 14 }}>
              Completa al menos una iniciativa (Nombre, Objetivo y Estatus).
            </p>
          )}

          <div className="enc-initiatives">
            {iniciativas.map((it, i) => {
              const rowErr = errors.rows?.[i] || {}
              return (
                <div className="enc-initiative-row" key={i}>
                  <div className={`enc-field ${rowErr.nombre ? 'is-invalid' : ''}`}>
                    <label className="enc-row-label">Nombre de la iniciativa<span className="enc-req">*</span></label>
                    <input
                      className="enc-input"
                      type="text"
                      placeholder="Escriba su respuesta"
                      value={it.nombre}
                      onChange={e => updateIniciativa(i, 'nombre', e.target.value)}
                    />
                    {rowErr.nombre && <p className="enc-error-msg">Ingresa el nombre.</p>}
                  </div>

                  <div className={`enc-field ${rowErr.objetivo ? 'is-invalid' : ''}`}>
                    <label className="enc-row-label">Objetivo de la iniciativa<span className="enc-req">*</span></label>
                    <textarea
                      className="enc-textarea"
                      placeholder="Escriba su respuesta"
                      value={it.objetivo}
                      onChange={e => updateIniciativa(i, 'objetivo', e.target.value)}
                    />
                    {rowErr.objetivo && <p className="enc-error-msg">Describe el objetivo.</p>}
                  </div>

                  <div className={`enc-field ${rowErr.estatus ? 'is-invalid' : ''}`}>
                    <label className="enc-row-label">Estatus de la iniciativa<span className="enc-req">*</span></label>
                    <select
                      className="enc-select"
                      value={it.estatus}
                      onChange={e => updateIniciativa(i, 'estatus', e.target.value)}
                    >
                      <option value="" disabled>Selecciona...</option>
                      {ESTATUS_OPCIONES.map(op => (
                        <option key={op} value={op}>{op}</option>
                      ))}
                    </select>
                    {rowErr.estatus && <p className="enc-error-msg">Selecciona el estatus.</p>}
                  </div>

                  <button
                    type="button"
                    className="enc-row-remove"
                    onClick={() => removeIniciativa(i)}
                    title="Eliminar iniciativa"
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>

          <button type="button" className="enc-add-initiative" onClick={addIniciativa}>
            + Agregar otra iniciativa
          </button>
        </div>

        {/* SECCIÓN 3 */}
        <div className="enc-section">
          <p className="enc-section-title">¿Hay algo más que quieras agregar? <em>(opcional)</em></p>
          <p className="enc-section-sub">Comentarios adicionales, contexto o personas involucradas.</p>
          <textarea
            className="enc-textarea"
            placeholder="Comentarios adicionales..."
            value={comentarios}
            onChange={e => setComentarios(e.target.value)}
            maxLength={400}
          />
          <div className="enc-charcount">{comentarios.length} / 400</div>
        </div>

        <div className="enc-footer">
          <button type="submit" className="enc-submit-btn" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar respuesta'}
          </button>
          {formError && <p className="enc-error-msg" style={{ marginLeft: 16 }}>{formError}</p>}
          <p className="enc-footer-note">No compartas contraseñas ni datos confidenciales en este formulario.</p>
        </div>
      </form>
    </div>
  )
}
