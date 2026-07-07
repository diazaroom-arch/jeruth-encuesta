import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import * as XLSX from 'xlsx'
import './Admin.css'

const ADMIN_PASSWORD = 'mejoracontinua123'

export default function Admin() {
  const [unlocked, setUnlocked] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (sessionStorage.getItem('jeruth_admin_unlocked') === 'true') {
      setUnlocked(true)
    }
  }, [])

  useEffect(() => {
    if (unlocked) fetchData()
  }, [unlocked])

  async function fetchData() {
    setLoading(true)
    const { data: rows, error: err } = await supabase
      .from('respuestas_encuesta')
      .select('*')
      .order('fecha_registro', { ascending: false })
    if (err) { setError('Error al cargar respuestas.'); setLoading(false); return }
    setData(rows || [])
    setLoading(false)
  }

  function handleLogin(e) {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('jeruth_admin_unlocked', 'true')
      setUnlocked(true)
      setLoginError('')
    } else {
      setLoginError('Contraseña incorrecta.')
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('jeruth_admin_unlocked')
    setUnlocked(false)
    setPassword('')
    setData([])
  }

  // Aplana la data: una fila por cada iniciativa reportada
  const filas = data.flatMap(r =>
    (r.iniciativas && r.iniciativas.length > 0 ? r.iniciativas : [{ nombre: '—', objetivo: '—', estatus: '—' }])
      .map(it => ({
        nombre: r.nombre,
        empresa: r.empresa,
        iniciativa: it.nombre,
        objetivo: it.objetivo,
        estatus: it.estatus,
        comentarios: r.comentarios,
        fecha: r.fecha_registro,
      }))
  )

  function downloadExcel() {
    const rows = filas.map((f, i) => ({
      '#': i + 1,
      'Nombre completo': f.nombre,
      'Unidad de negocio': f.empresa,
      'Iniciativa': f.iniciativa,
      'Objetivo': f.objetivo,
      'Estatus': f.estatus,
      'Comentarios adicionales': f.comentarios || '—',
      'Fecha de registro': f.fecha ? new Date(f.fecha).toLocaleString('es-PE') : '—',
    }))

    const ws = XLSX.utils.json_to_sheet(rows)
    const colWidths = [5, 28, 22, 26, 50, 18, 32, 20]
    ws['!cols'] = colWidths.map(w => ({ wch: w }))

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Iniciativas')
    XLSX.writeFile(wb, `Encuesta_Iniciativas_Jeruth_${new Date().toLocaleDateString('es-PE').replace(/\//g, '-')}.xlsx`)
  }

  const totalRespuestas = data.length
  const totalIniciativas = data.reduce((acc, r) => acc + (r.iniciativas ? r.iniciativas.length : 0), 0)
  const implementadas = filas.filter(f => f.estatus === 'Ya implementado').length
  const promedio = totalRespuestas > 0 ? (totalIniciativas / totalRespuestas).toFixed(1) : 0

  function badgeClass(estatus) {
    switch (estatus) {
      case 'Ya implementado': return 'adm-badge-yes'
      case 'En desarrollo': return 'adm-badge-dev'
      case 'En planificación': return 'adm-badge-plan'
      case 'Idea inicial': return 'adm-badge-idea'
      default: return 'adm-badge-no'
    }
  }

  // Pantalla de candado si no se ha ingresado la contraseña
  if (!unlocked) {
    return (
      <div className="adm-login-page">
        <form className="adm-login-card" onSubmit={handleLogin}>
          <div className="adm-logo-mark adm-logo-mark--lg">J</div>
          <h1 className="adm-login-title">Panel de resultados</h1>
          <p className="adm-login-sub">Corporación Jeruth · Acceso restringido</p>

          <label className="adm-login-label">Contraseña</label>
          <input
            className="adm-login-input"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            autoFocus
          />

          {loginError && <p className="adm-login-error">{loginError}</p>}

          <button className="adm-btn-download adm-login-btn" type="submit">
            Ingresar
          </button>
        </form>
      </div>
    )
  }

  // Panel normal, ya desbloqueado
  return (
    <div className="adm-wrap">
      <header className="adm-header">
        <div className="adm-logo">
          <div className="adm-logo-mark">J</div>
          <span>Corporación Jeruth <em>| Panel de resultados</em></span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="adm-btn-download" onClick={downloadExcel} disabled={filas.length === 0}>
            Descargar Excel
          </button>
          <button className="adm-btn-logout" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="adm-stats">
        <div className="adm-stat">
          <div className="adm-stat-num">{totalRespuestas}</div>
          <div className="adm-stat-label">Colaboradores que respondieron</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{totalIniciativas}</div>
          <div className="adm-stat-label">Iniciativas registradas</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{implementadas}</div>
          <div className="adm-stat-label">Ya implementadas</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-num">{promedio}</div>
          <div className="adm-stat-label">Iniciativas por persona (prom.)</div>
        </div>
      </div>

      {loading && <p className="adm-msg">Cargando respuestas...</p>}
      {error && <p className="adm-msg adm-error">{error}</p>}
      {!loading && filas.length === 0 && <p className="adm-msg">Aún no hay respuestas registradas.</p>}

      {!loading && filas.length > 0 && (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Unidad</th>
                <th>Iniciativa</th>
                <th>Objetivo</th>
                <th>Estatus</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td><strong>{f.nombre}</strong></td>
                  <td>{f.empresa}</td>
                  <td>{f.iniciativa}</td>
                  <td className="adm-td-desc">{f.objetivo}</td>
                  <td><span className={`adm-badge ${badgeClass(f.estatus)}`}>{f.estatus}</span></td>
                  <td className="adm-td-date">{f.fecha ? new Date(f.fecha).toLocaleDateString('es-PE') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
