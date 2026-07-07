import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import * as XLSX from 'xlsx'
import './Admin.css'

const CLAVE = 'mejoracontinua123'

export default function Admin() {
  const [autenticado, setAutenticado] = useState(false)
  const [inputClave, setInputClave] = useState('')
  const [errorClave, setErrorClave] = useState('')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (autenticado) fetchData()
  }, [autenticado])

  function handleLogin() {
    if (inputClave === CLAVE) {
      setAutenticado(true)
      setErrorClave('')
    } else {
      setErrorClave('Contraseña incorrecta. Intenta nuevamente.')
    }
  }

  async function fetchData() {
    setLoading(true)
    const { data: rows, error: err } = await supabase
      .from('respuestas_encuesta')
      .select('*')
      .order('fecha_registro', { ascending: false })
    if (err) { setError('Error al cargar respuestas.'); setLoading(false); return }
    setData(rows)
    setLoading(false)
  }

  function downloadExcel() {
    const rows = data.map((r, i) => ({
      '#': i + 1,
      'Nombre completo': r.nombre,
      'Empresa': r.empresa,
      'Tiene proyecto': r.tiene_proyecto === 'si' ? 'Sí' : 'No',
      'Descripción del proyecto': r.descripcion_proyecto || '—',
      'Nivel del proyecto': r.nivel_proyecto || '—',
      'Comentarios adicionales': r.comentarios || '—',
      'Fecha de registro': new Date(r.fecha_registro).toLocaleString('es-PE'),
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const colWidths = [5, 30, 25, 15, 60, 20, 40, 22]
    ws['!cols'] = colWidths.map(w => ({ wch: w }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Respuestas')
    XLSX.writeFile(wb, `Encuesta_Proyectos_Jeruth_${new Date().toLocaleDateString('es-PE').replace(/\//g, '-')}.xlsx`)
  }

  const conProyecto = data.filter(r => r.tiene_proyecto === 'si').length
  const sinProyecto = data.filter(r => r.tiene_proyecto === 'no').length

  if (!autenticado) return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-logo" style={{ marginBottom: '1.5rem' }}>
          <div className="adm-logo-mark">J</div>
          <span>Corporación Jeruth <em>| Panel de resultados</em></span>
        </div>
        <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '0.375rem', color: '#1a1a18' }}>Acceso restringido</h2>
        <p style={{ fontSize: '13px', color: '#888780', marginBottom: '1.25rem' }}>Ingresa la contraseña para ver los resultados de la encuesta.</p>
        <input
          className="adm-login-input"
          type="password"
          placeholder="Contraseña"
          value={inputClave}
          onChange={e => { setInputClave(e.target.value); setErrorClave('') }}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          autoFocus
        />
        {errorClave && <p className="adm-login-error">{errorClave}</p>}
        <button className="adm-btn-login" onClick={handleLogin}>Ingresar</button>
      </div>
    </div>
  )

  return (
    <div className="adm-wrap">
      <header className="adm-header">
        <div className="adm-logo">
          <div className="adm-logo-mark">J</div>
          <span>Corporación Jeruth <em>| Panel de resultados</em></span>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="adm-btn-refresh" onClick={fetchData}>Actualizar</button>
          <button className="adm-btn-download" onClick={downloadExcel} disabled={data.length === 0}>Descargar Excel</button>
        </div>
      </header>

      <div className="adm-stats">
        <div className="adm-stat">
          <div className="adm-stat-num">{data.length}</div>
          <div className="adm-stat-label">Respuestas totales</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{conProyecto}</div>
          <div className="adm-stat-label">Con proyecto</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{sinProyecto}</div>
          <div className="adm-stat-label">Sin proyecto</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{data.length > 0 ? Math.round(conProyecto / data.length * 100) : 0}%</div>
          <div className="adm-stat-label">Participación activa</div>
        </div>
      </div>

      {loading && <p className="adm-msg">Cargando respuestas...</p>}
      {error && <p className="adm-msg adm-error">{error}</p>}
      {!loading && data.length === 0 && <p className="adm-msg">Aún no hay respuestas registradas.</p>}

      {!loading && data.length > 0 && (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Empresa</th>
                <th>¿Tiene proyecto?</th>
                <th>Descripción</th>
                <th>Nivel</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td><strong>{r.nombre}</strong></td>
                  <td>{r.empresa}</td>
                  <td>
                    <span className={`adm-badge ${r.tiene_proyecto === 'si' ? 'adm-badge-yes' : 'adm-badge-no'}`}>
                      {r.tiene_proyecto === 'si' ? 'Sí' : 'No'}
                    </span>
                  </td>
                  <td className="adm-td-desc">{r.descripcion_proyecto || <em>—</em>}</td>
                  <td>{r.nivel_proyecto || <em>—</em>}</td>
                  <td className="adm-td-date">{new Date(r.fecha_registro).toLocaleDateString('es-PE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
