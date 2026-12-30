import { useEffect, useMemo, useState } from 'react'
import Credit from '../Credit.jsx'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../Icon'
import { useAuth } from '../auth'
import { DEMO_OTP, DEMO_PHONE, getCustomer, setCustomer } from '../customer'
import { LangSwitch, useLang } from '../i18n'
import { cleanPhone } from '../lib'
import { useStore } from '../store'

// One sign-in page: Owner · Staff · Customer.
export default function Login() {
  const { user, login } = useAuth()
  const store = useStore()
  const { t } = useLang()
  const loc = useLocation()
  const nav = useNavigate()
  const [mode, setMode] = useState(loc.state?.mode === 'customer' ? 'customer' : 'team')
  const [phone, setPhone] = useState('')
  const [otpFor, setOtpFor] = useState(null)
  const [phoneErr, setPhoneErr] = useState('')
  const [preset, setPreset] = useState(null) // demo: tap a name to fill its PIN
  const to = loc.state?.from || '/app'

  // Every PIN in the business: owner, each branch's counter phone and every barber.
  // One PIN pad; the PIN tells us who it is and which branch they work at.
  const pins = useMemo(() => {
    const list = [{ pin: store.salon.ownerPin || '1234', user: { role: 'owner', name: 'Owner', staffId: null }, short: t('Owner') }]
    for (const b of store.branches) {
      const d = store.dataOf(b.id)
      list.push({ pin: d.salon.counterPin, user: { role: 'counter', name: 'Counter', staffId: null, branchId: b.id }, label: t('Counter') + ' · ' + (b.area || b.name), short: t('Counter') })
      for (const s of d.staff) if (s.active !== false && s.pin) list.push({ pin: s.pin, user: { role: 'staff', name: s.name, staffId: s.id, branchId: b.id }, label: s.name + ' · ' + (b.area || b.name), short: s.name, color: s.color })
    }
    return list
  }, [store, t])
  const teamCheck = (pin) => {
    const hit = pins.find((x) => x.pin === pin)
    return hit && (() => { if (hit.user.branchId) store.switchBranch(hit.user.branchId); login(hit.user) })
  }
  const custCheck = (pin) => pin === DEMO_OTP && (() => { setCustomer({ phone: otpFor }); nav('/me') })

  if (user) return <Navigate to={to} replace />
  if (mode === 'customer' && getCustomer() && !otpFor) return <Navigate to="/me" replace />

  const sendOtp = () => {
    const p = cleanPhone(phone)
    if (p.length !== 10) return setPhoneErr(t('Enter a 10-digit mobile number'))
    setPhoneErr('')
    setOtpFor(p)
  }

  return (
    <div className="login">
      <div className="login-art">
        <Link to="/" className="brand light">
          <span className="shop-badge md">{store.salon.name.slice(0, 1)}</span>
          <b>{store.salon.name}</b>
        </Link>
        <div className="login-pitch">
          <h2>{t('Every chair. Every branch.')} <em>{t('One app.')}</em></h2>
          <ul>
            <li><Icon name="chart" size={18} /> {t('Owner sees every branch and every rupee')}</li>
            <li><Icon name="scissors" size={18} /> {t('Barbers see their own chair and earnings')}</li>
            <li><Icon name="user" size={18} /> {t('Customers see their visits and book again')}</li>
          </ul>
        </div>
      </div>

      <div className="login-card">
        <div className="login-top">
          <Link to="/" className="link"><Icon name="chevL" size={16} /> {t('Website')}</Link>
          <LangSwitch />
        </div>

        <div className="who-hd">
          <span className="shop-badge">{store.salon.name.slice(0, 1)}</span>
          <div>
            <b>{store.salon.name}</b>
            <span className="muted small">{store.salon.tagline}</span>
          </div>
        </div>
        <h1>{t('Sign in')}</h1>

        <div className="seg seg-big role-seg" role="tablist">
          {[
            ['team', 'scissors', 'Owner & staff'],
            ['customer', 'user', 'Customer'],
          ].map(([k, ic, l]) => (
            <button key={k} role="tab" aria-selected={mode === k} className={mode === k ? 'on' : ''} onClick={() => { setMode(k); setOtpFor(null) }}>
              <Icon name={ic} size={16} /> {t(l)}
            </button>
          ))}
        </div>

        {mode === 'team' && (
          <>
            <PinPad key="team" check={teamCheck} label={t('Enter your PIN')} preset={preset} />
            <div className="demo-rows">
              <span className="demo-rows-hd"><Icon name="sparkle" size={13} /> {t('Demo · tap a name to sign in')}</span>
              <div className="dp-row">
                <span className="dp-name">{store.salon.name}</span>
                <div className="dp-chips">
                  {pins.map((x) => (
                    <button key={x.pin} className={x.user.role === 'owner' ? 'own' : ''} style={{ '--c': x.color || '#0071e3' }} onClick={() => setPreset({ pin: x.pin, n: Date.now() })}>
                      {x.user.role === 'owner' ? <Icon name="star" size={12} /> : x.user.role === 'counter' ? <Icon name="receipt" size={12} /> : <i />}
                      {x.short} <em>{x.pin}</em>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {mode === 'customer' && !otpFor && (
          <div className="fsec login-form">
            <label className="field">
              <span>{t('Your mobile number')}</span>
              <input inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" onKeyDown={(e) => e.key === 'Enter' && sendOtp()} />
            </label>
            {phoneErr && <p className="form-err">{phoneErr}</p>}
            <button className="btn btn-primary btn-lg wide-btn" onClick={sendOtp}>{t('Get OTP')} <Icon name="arrowR" size={18} /></button>
            <button className="link center" onClick={() => setPhone(DEMO_PHONE)}><Icon name="sparkle" size={14} /> {t('Use demo customer')} ({DEMO_PHONE})</button>
          </div>
        )}
        {mode === 'customer' && otpFor && (
          <PinPad key={otpFor} check={custCheck} label={t('Enter the OTP sent to {p}', { p: otpFor })} demo={t('Demo OTP') + ': ' + DEMO_OTP} />
        )}
        <Credit />
      </div>
    </div>
  )
}

function PinPad({ check, label, demo, preset }) {
  const { t } = useLang()
  const [pin, setPin] = useState('')
  const [err, setErr] = useState(false)
  useEffect(() => {
    if (preset) setPin(preset.pin)
  }, [preset])
  // Check once the 4th digit is in. Effects depend on booleans so they run once per attempt.
  const go = pin.length === 4 ? check(pin) : null
  const ok = !!go
  const bad = pin.length === 4 && !go
  useEffect(() => {
    if (!bad) return
    setErr(true)
    const id = setTimeout(() => { setPin(''); setErr(false) }, 700)
    return () => clearTimeout(id)
  }, [bad])
  useEffect(() => {
    if (ok) go()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok])
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
      if (/^\d$/.test(e.key)) setPin((v) => (v.length < 4 ? v + e.key : v))
      else if (e.key === 'Backspace') setPin((v) => v.slice(0, -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const press = (d) => setPin((v) => (v.length < 4 ? v + d : v))
  return (
    <div className="pin-box">
      <p className="muted">{err ? <span className="danger-text">{t('Wrong PIN. Try again.')}</span> : label}</p>
      <div className={'pin-dots' + (err ? ' shake' : '')} aria-label={t('PIN')}>
        {[0, 1, 2, 3].map((i) => <i key={i} className={i < pin.length ? 'on' : ''} />)}
      </div>
      <div className="pin-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} onClick={() => press(d)}>{d}</button>
        ))}
        <span />
        <button onClick={() => press('0')}>0</button>
        <button className="pin-del" onClick={() => setPin((v) => v.slice(0, -1))} aria-label={t('Delete')}><Icon name="chevL" size={22} /></button>
      </div>
      {demo && <p className="muted tiny">{demo}</p>}
    </div>
  )
}
