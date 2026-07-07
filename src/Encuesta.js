import { useState } from 'react'
import { supabase } from './supabase'
import './Encuesta.css'

const EMPRESAS = [
  { val: 'El', label: 'Él' },
  { val: 'Adams', label: 'Adams' },
  { val: 'John Holden', label: 'John Holden' },
  { val: 'Lukers', label: 'Lukers' },
  { val: 'Barrio', label: 'Barrio' },
  { val: 'Samitex', label: 'Samitex' },
  { val: 'Texcorp', label: 'Texcorp' },
  { val: 'Panorama Outsourcing', label: 'Panorama Outsourcing' },
  { val: 'SINERCORP', label: 'SINERCORP' },
  { val: 'Tandem', label: 'Tandem' },
  { val: 'Llave en Mano', label: 'Llave en Mano' },
  { val: 'Aneljo', label: 'Aneljo' },
  { val: 'América', label: 'América' },
  { val: 'Otra', label: 'Otra empresa del grupo' },
]

const NIVELES = [
  { val: 'Idea inicial', label: 'Idea inicial', desc: 'Tengo la idea pero aún no he comenzado a planificarla.' },
  { val: 'En planificación', label: 'En planificación', desc: 'Estoy analizando cómo llevarlo a cabo o armando el plan.' },
  { val: 'En desarrollo', label: 'En desarrollo', desc: 'Ya estoy trabajando en ello, pero aún no está completo.' },
  { val: 'Implementado', label: 'Ya implementado', desc: 'El proyecto está en marcha o ya fue ejecutado.' },
]

const TOTAL_STEPS = 5

export default function Encuesta() {
  const [step, setStep] = useState(1)
  const [nombre, setNombre] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [tieneProyecto, setTieneProyecto] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [nivel, setNivel] = useState('')
  const [comentarios, setComentarios] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const stepLabels = ['Identificación', 'Empresa', 'Proyecto', 'Detalle', 'Nivel y envío']
  const progress = (step / TOTAL_STEPS) * 100

  function validate() {
    if (step === 1 && nombre.trim().length < 3) { setError('Ingresa tu nombre completo.'); return false }
    if (step === 2 && !empresa) { setError('Selecciona tu empresa para continuar.'); return false }
    if (step === 3 && !tieneProyecto) { setError('Selecciona una opción para continuar.'); return false }
    if (step === 4 && descripcion.trim().length < 10) { setError('Describe tu proyecto con un poco más de detalle.'); return false }
    if (step === 5 && !nivel) { setError('Selecciona el nivel de avance de tu proyecto.'); return false }
    return true
  }

  function next() {
    if (!validate()) return
    setError('')
    if (step === 3 && tieneProyecto === 'no') { handleSubmit(); return }
    if (step < TOTAL_STEPS) setStep(s => s + 1)
  }

  function back() {
    setError('')
    if (step > 1) setStep(s => s - 1)
  }

  async function handleSubmit() {
    if (step === 5 && !validate()) return
    setLoading(true)
    setError('')
    const { error: err } = await supabase.from('respuestas_encuesta').insert([{
      nombre: nombre.trim(),
      empresa,
      tiene_proyecto: tieneProyecto,
      descripcion_proyecto: tieneProyecto === 'si' ? descripcion.trim() : '',
      nivel_proyecto: tieneProyecto === 'si' ? nivel : 'No aplica',
      comentarios: tieneProyecto === 'si' ? comentarios.trim() : '',
    }])
    setLoading(false)
    if (err) { setError('Hubo un error al enviar. Intenta nuevamente.'); return }
    setEnviado(true)
  }

  if (enviado) return (
    <div className="enc-wrap">
      <div className="enc-success">
        <div className="success-icon">✓</div>
        <h2>Respuesta registrada</h2>
        <p>Gracias por compartir tu iniciativa. El área de Organización y Métodos revisará tu aporte y se pondrá en contacto si es necesario.</p>
      </div>
    </div>
  )

  return (
    <div className="enc-wrap">
      <header className="enc-header">
        <div className="enc-logo">
          <div className="enc-logo-mark">J</div>
          <span className="enc-logo-name">Corporación Jeruth <em>| O&amp;M</em></span>
        </div>
        <h1>Levantamiento de iniciativas y proyectos</h1>
        <p>Comparte con nosotros las ideas o proyectos que tienes en mente para tu área.</p>
      </header>

      <div className="enc-card">
        <div className="enc-progress-bar">
          <div className="enc-progress-fill" style={{ width: progress + '%' }} />
        </div>
        <div className="enc-step-info">
          <span className="enc-step-label">Paso {step} de {TOTAL_STEPS}</span>
          <span className="enc-step-name">{stepLabels[step - 1]}</span>
        </div>

        {step === 1 && (
          <div className="enc-step">
            <h2>¿Cuál es tu nombre completo?</h2>
            <p className="enc-hint">Ingresa tu nombre tal como aparece en tu contrato.</p>
            <input
              className="enc-input"
              type="text"
              placeholder="Ej: María González Ríos"
              value={nombre}
              onChange={e => { setNombre(e.target.value); setError('') }}
              maxLength={100}
              autoFocus
            />
          </div>
        )}

        {step === 2 && (
          <div className="enc-step">
            <h2>¿A qué empresa del grupo perteneces?</h2>
            <p className="enc-hint">Selecciona la empresa donde trabajas actualmente.</p>
            <div className="enc-options">
              {EMPRESAS.map(e => (
                <button
                  key={e.val}
                  className={`enc-option ${empresa === e.val ? 'selected' : ''}`}
                  onClick={() => { setEmpresa(e.val); setError('') }}
                >
                  <span className="enc-radio">{empresa === e.val && <span className="enc-radio-dot" />}</span>
                  <span className="enc-option-label">{e.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="enc-step">
            <h2>¿Tienes algún proyecto o idea que quieras implementar en tu área?</h2>
            <p className="enc-hint">Puede ser una mejora de proceso, una herramienta o una iniciativa de cualquier tipo.</p>
            <div className="enc-options">
              <button className={`enc-option enc-option-lg ${tieneProyecto === 'si' ? 'selected' : ''}`} onClick={() => { setTieneProyecto('si'); setError('') }}>
                <span className="enc-radio">{tieneProyecto === 'si' && <span className="enc-radio-dot" />}</span>
                <div>
                  <div className="enc-option-label">Sí, tengo un proyecto o idea</div>
                  <div className="enc-option-desc">Tengo algo concreto que me gustaría implementar o explorar.</div>
                </div>
              </button>
              <button className={`enc-option enc-option-lg ${tieneProyecto === 'no' ? 'selected' : ''}`} onClick={() => { setTieneProyecto('no'); setError('') }}>
                <span className="enc-radio">{tieneProyecto === 'no' && <span className="enc-radio-dot" />}</span>
                <div>
                  <div className="enc-option-label">No por ahora</div>
                  <div className="enc-option-desc">En este momento no tengo una iniciativa específica para compartir.</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="enc-step">
            <h2>Cuéntanos sobre tu proyecto o idea</h2>
            <p className="enc-hint">Describe en qué consiste, qué problema resuelve o qué mejora busca generar.</p>
            <textarea
              className="enc-textarea"
              placeholder="Describe tu proyecto aquí..."
              value={descripcion}
              onChange={e => { setDescripcion(e.target.value); setError('') }}
              maxLength={800}
            />
            <div className="enc-charcount">{descripcion.length} / 800</div>
          </div>
        )}

        {step === 5 && (
          <div className="enc-step">
            <h2>¿En qué nivel se encuentra este proyecto?</h2>
            <p className="enc-hint">Selecciona el estado más cercano a la situación actual de tu iniciativa.</p>
            <div className="enc-options">
              {NIVELES.map(n => (
                <button
                  key={n.val}
                  className={`enc-option enc-option-lg ${nivel === n.val ? 'selected' : ''}`}
                  onClick={() => { setNivel(n.val); setError('') }}
                >
                  <span className="enc-radio">{nivel === n.val && <span className="enc-radio-dot" />}</span>
                  <div>
                    <div className="enc-option-label">{n.label}</div>
                    <div className="enc-option-desc">{n.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <div className="enc-divider" />
            <h3>¿Hay algo más que quieras agregar? <em>(opcional)</em></h3>
            <p className="enc-hint">Comentarios adicionales, contexto o personas involucradas.</p>
            <textarea
              className="enc-textarea enc-textarea-sm"
              placeholder="Comentarios adicionales..."
              value={comentarios}
              onChange={e => setComentarios(e.target.value)}
              maxLength={400}
            />
            <div className="enc-charcount">{comentarios.length} / 400</div>
          </div>
        )}

        {error && <p className="enc-error">{error}</p>}

        <div className="enc-nav">
          <button className="enc-btn-back" onClick={back} style={{ visibility: step > 1 ? 'visible' : 'hidden' }}>
            ← Anterior
          </button>
          {step < TOTAL_STEPS && !(step === 3 && tieneProyecto === 'no') && (
            <button className="enc-btn-next" onClick={next}>
              Siguiente →
            </button>
          )}
          {(step === TOTAL_STEPS || (step === 3 && tieneProyecto === 'no')) && (
            <button className="enc-btn-submit" onClick={step === 5 ? handleSubmit : next} disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar respuesta'}
            </button>
          )}
        </div>
      </div>

      <footer className="enc-footer">
        Corporación Jeruth · Área de Organización y Métodos
      </footer>
    </div>
  )
}
