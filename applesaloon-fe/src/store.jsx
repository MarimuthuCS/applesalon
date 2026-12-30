import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { addDays, daysBetween, freeStaff, isBusy, nowMin, rng, todayStr, toHM, toMin, uid } from './lib'
import { DEMO_PHONE } from './customer'

const KEY = 'apple-demo-v6-' // + branch id
const BRANCHES_KEY = 'apple-branches-v6'
const CUR_KEY = 'apple-branch'

// Demo shop: an A/C men's salon. Owners change all of this in Settings.
const SERVICES = [
  { id: 's1', name: 'Haircut', ta: 'முடிவெட்டு', cat: 'hair', mins: 30, price: 150 },
  { id: 's2', name: 'Beard trim', ta: 'தாடி டிரிம்', cat: 'beard', mins: 15, price: 80 },
  { id: 's3', name: 'Haircut + beard', ta: 'முடிவெட்டு + தாடி', cat: 'hair', mins: 40, price: 200 },
  { id: 's4', name: 'Clean shave', ta: 'ஷேவிங்', cat: 'beard', mins: 15, price: 70 },
  { id: 's5', name: 'Kids haircut', ta: 'குழந்தைகள் முடிவெட்டு', cat: 'hair', mins: 20, price: 120 },
  { id: 's6', name: 'Head massage', ta: 'தலை மசாஜ்', cat: 'care', mins: 20, price: 150 },
  { id: 's7', name: 'Hair colour', ta: 'ஹேர் கலர்', cat: 'colour', mins: 40, price: 350 },
  { id: 's8', name: 'Beard colour', ta: 'தாடி கலர்', cat: 'colour', mins: 25, price: 200 },
  { id: 's9', name: 'Hair spa', ta: 'ஹேர் ஸ்பா', cat: 'care', mins: 45, price: 600 },
  { id: 's10', name: 'Facial', ta: 'ஃபேஷியல்', cat: 'care', mins: 40, price: 500 },
  { id: 's11', name: 'D-Tan', ta: 'டி-டான்', cat: 'care', mins: 30, price: 400 },
  { id: 's12', name: 'Hair straightening', ta: 'ஹேர் ஸ்ட்ரெயிட்டனிங்', cat: 'colour', mins: 90, price: 1500 },
]

// pin: demo PIN each barber uses on his own phone. chair: chair number in the shop.
const STAFF = [
  { id: 't1', name: 'Hari', role: 'Senior barber', color: '#c2577f', commission: 30, chair: 1, pin: '1111' },
  { id: 't2', name: 'Karthick', role: 'Barber', color: '#2f7f8f', commission: 25, chair: 2, pin: '2222' },
  { id: 't3', name: 'Siva', role: 'Barber', color: '#c08a3e', commission: 25, chair: 3, pin: '3333' },
]

// kind: 'use' = used in services, 'sell' = sold to customers over the counter
const PRODUCTS = [
  { id: 'p1', name: 'Shampoo 1 L', ta: 'ஷாம்பு 1 லி', kind: 'use', stock: 3, low: 2, unit: 'bottle', cost: 450 },
  { id: 'p2', name: 'Shaving cream', ta: 'ஷேவிங் க்ரீம்', kind: 'use', stock: 6, low: 3, unit: 'tube', cost: 120 },
  { id: 'p3', name: 'Blades (box of 100)', ta: 'பிளேடு (100 பெட்டி)', kind: 'use', stock: 1, low: 2, unit: 'box', cost: 380 },
  { id: 'p4', name: 'Hair colour', ta: 'ஹேர் கலர்', kind: 'use', stock: 12, low: 5, unit: 'pack', cost: 90 },
  { id: 'p5', name: 'Talc 400 g', ta: 'பவுடர் 400 கி', kind: 'use', stock: 4, low: 2, unit: 'tin', cost: 160 },
  { id: 'p6', name: 'Hair gel 100 ml', ta: 'ஹேர் ஜெல் 100 மி.லி', kind: 'sell', stock: 8, low: 3, unit: 'pc', cost: 95, price: 180 },
  { id: 'p7', name: 'Beard oil 30 ml', ta: 'தாடி எண்ணெய் 30 மி.லி', kind: 'sell', stock: 2, low: 3, unit: 'pc', cost: 150, price: 299 },
  { id: 'p8', name: 'Hair wax 75 g', ta: 'ஹேர் வேக்ஸ் 75 கி', kind: 'sell', stock: 6, low: 2, unit: 'pc', cost: 130, price: 250 },
  { id: 'p9', name: 'Aftershave 100 ml', ta: 'ஆஃப்டர்ஷேவ் 100 மி.லி', kind: 'sell', stock: 5, low: 2, unit: 'pc', cost: 120, price: 220 },
]

const PEOPLE = [
  'Ramesh K', 'Rahul Kumar', 'Sundar M', 'Vignesh S', 'Prakash R', 'Anand K', 'Suresh M', 'Dinesh V',
  'Arjun P', 'Saravanan V', 'Gopi R', 'Mani N', 'Vijay T', 'Naveen J', 'Manoj T', 'Praveen G',
  'Sathish B', 'Hari T', 'Ashok G', 'Bharath B', 'Ganesh L', 'Kumar C', 'Selvam C', 'Raja A',
  'Karthi L', 'Senthil K', 'Bala Murugan', 'Siva Shankar',
].map((n) => [n, 'm'])

// Second demo branch: smaller shop, 3 chairs.
const STAFF_B2 = [
  { id: 't1', name: 'Prabhu', role: 'Senior barber', color: '#3f7f8c', commission: 30, chair: 1, pin: '5555' },
  { id: 't2', name: 'Vinoth', role: 'Barber', color: '#b5577b', commission: 25, chair: 2, pin: '6666' },
  { id: 't3', name: 'Arun', role: 'Barber', color: '#4f7a4a', commission: 25, chair: 3, pin: '7777' },
]
const PEOPLE_B2 = [
  'Muthu S', 'Kannan R', 'Sakthi V', 'Elango P', 'Rajesh M', 'Ramesh K', 'Sridhar N', 'Velu T',
  'Murali B', 'Thiru A', 'Ravi G', 'Kathir S', 'Jeeva R', 'Lokesh M', 'Nithin P', 'Pradeep V',
  'Sanjay K', 'Tamil S', 'Vasu R', 'Yogesh B', 'Aravind C', 'Balaji N', 'Cheran M', 'Dhanush K',
  'Ezhil R', 'Faizal A', 'Gautham S', 'Harish V',
].map((n) => [n, 'm'])

const BRANCH_SEED = {
  b1: { seed: 11, staff: STAFF, people: PEOPLE, area: 'Main branch', prefix: 'AMS', scale: 0.8 },
  b2: { seed: 29, staff: STAFF_B2, people: PEOPLE_B2, area: 'Second branch', prefix: 'AM2', scale: 0.6, counterPin: '9999' },
}
// One shop. The owner can add more branches from the app.
const DEFAULT_BRANCHES = [{ id: 'b1', name: 'Apple Mens Saloon', area: 'Main branch' }]

const SALON = {
  name: 'Apple Mens Saloon',
  tagline: 'A/C Men’s Saloon',
  type: 'men',
  phone: '9876543210',
  area: 'Main branch',
  open: '09:00',
  close: '21:00',
  remindHours: 2,
  winbackDays: 30,
  offer: 10,
  gst: false,
  gstRate: 18,
  gstNo: '',
  prefix: 'AMS',
  openingCash: 1500,
  reviewLink: '',
  ownerPin: '1234',
  counterPin: '0000',
}

const EXPENSE_NOTES = [
  ['Tea & snacks', 'food', 60, 140],
  ['Towel laundry', 'supplies', 150, 300],
  ['Cotton & tissues', 'supplies', 80, 220],
  ['Auto fare', 'travel', 60, 150],
]

function makeSeed(bid = 'b1') {
  const cfg = BRANCH_SEED[bid] || BRANCH_SEED.b1
  const r = rng(cfg.seed)
  const T = todayStr()
  const now = nowMin()
  const pick = (a) => a[Math.floor(r() * a.length)]
  const services = SERVICES.map((s) => ({ ...s }))
  const svc = Object.fromEntries(services.map((s) => [s.id, s]))
  const staff = cfg.staff.map((s) => ({ ...s, active: true }))
  const products = PRODUCTS.map((p) => ({ ...p }))
  const customers = []
  const appts = []
  const bills = []
  const expenses = []
  const closings = {}
  const attendance = {}

  const MIX = [['s3'], ['s3'], ['s3'], ['s1'], ['s1'], ['s1'], ['s2'], ['s4'], ['s5'], ['s1', 's6'], ['s3', 's6'], ['s7'], ['s3', 's8'], ['s9'], ['s10'], ['s11'], ['s1', 's4']]
  const servicesFor = () => (r() < 0.012 ? ['s12'] : pick(MIX))
  const prefFor = () => pick([staff[0].id, ...staff.map((x) => x.id)])

  function book(c, date, startMin, status, extra = {}) {
    const ids = servicesFor(c.gender)
    const mins = ids.reduce((n, id) => n + svc[id].mins, 0)
    const price = ids.reduce((n, id) => n + svc[id].price, 0)
    let staffId = prefFor(c.gender)
    if (isBusy(appts, date, staffId, startMin, mins)) {
      const f = freeStaff(appts, staff, date, startMin, mins)
      if (!f) return null
      staffId = f.id
    }
    const a = {
      id: uid('a'),
      custId: c.id,
      serviceIds: ids,
      staffId,
      date,
      start: toHM(startMin),
      mins,
      price,
      status,
      source: pick(['phone', 'phone', 'walkin', 'online']),
      ...extra,
    }
    appts.push(a)
    return a
  }

  // A bill for a finished visit; sometimes with a product sold at the counter.
  function billFor(a) {
    const items = a.serviceIds.map((id) => ({ kind: 'svc', ref: id, name: svc[id].name, price: svc[id].price, qty: 1, staffId: a.staffId }))
    if (r() < 0.14) {
      const p = pick(products.filter((x) => x.kind === 'sell'))
      items.push({ kind: 'prod', ref: p.id, name: p.name, price: p.price, qty: 1, staffId: a.staffId })
    }
    const sub = items.reduce((n, i) => n + i.price * i.qty, 0)
    const discount = r() < 0.12 ? Math.round(sub * 0.1) : 0
    const total = sub - discount
    const m = r()
    const pay = m < 0.58 ? { upi: total } : m < 0.92 ? { cash: total } : { card: total }
    const end = toMin(a.start) + a.mins
    const by = r() < 0.6 ? 'Counter' : staff.find((x) => x.id === a.staffId)?.name || 'Counter'
    const b = { id: uid('b'), date: a.date, time: toHM(Math.min(end, 21 * 60)), custId: a.custId, apptId: a.id, items, sub, discount, gst: 0, total, pay, by }
    bills.push(b)
    a.billId = b.id
    a.price = total
  }

  cfg.people.forEach(([name, gender], i) => {
    const c = {
      id: 'c' + (i + 1),
      name,
      gender,
      phone: ((bid === 'b1' && i === 0) || (bid === 'b2' && i === 5)) ? (r(), DEMO_PHONE) : '9' + String(Math.floor(r() * 1e9)).padStart(9, '0'),
      notes: i === 0 ? 'Short sides, no. 2 machine. Beard: medium fade.' : i % 7 === 0 ? `Prefers ${staff[0].name}. Sensitive skin — no alum.` : '',
      createdAt: addDays(T, -160),
    }
    customers.push(c)
    const every = 16 + Math.floor(r() * 16)
    let ago = i % 4 === 1 ? 33 + Math.floor(r() * 22) : 2 + Math.floor(r() * 20)
    const single = i >= 26
    while (ago < 150) {
      const start = 600 + Math.floor(r() * 36) * 15
      const a = book(c, addDays(T, -ago), start, ago > 3 && r() < 0.06 ? 'noshow' : 'done')
      if (a && a.status === 'done') billFor(a)
      if (single) break
      ago += every + Math.floor(r() * 6)
    }
  })

  // Occasional clients: a busy salon sees many one-time visitors. Their visits fill the
  // last few weeks so the day book and reports look like a real month.
  const F = ['Ajay', 'Bala', 'Chandru', 'Dinesh', 'Ezhil', 'Gokul', 'Hari', 'Inba', 'Jagan', 'Kavin', 'Logesh', 'Mohan', 'Nandha', 'Pandi', 'Ragav', 'Santhosh', 'Tharun', 'Udhay', 'Vasanth', 'Yuvan']
  const G = F.map(() => 'm')
  const L = ['K', 'M', 'R', 'S', 'V', 'P']
  for (let ago = 26; ago >= 0; ago--) {
    // Today: only visits that finished before now.
    const room = ago === 0 ? Math.floor((now - 60 - 540) / 15) : 40
    if (room < 1) continue
    const n = Math.round((ago === 0 ? Math.min(14, Math.floor(room / 3)) : 6 + Math.floor(r() * 7)) * cfg.scale)
    for (let k = 0; k < n; k++) {
      const fi = Math.floor(r() * F.length)
      const date = addDays(T, -ago)
      const c = { id: 'c' + (customers.length + 1), name: F[fi] + ' ' + pick(L), gender: G[fi], phone: '9' + String(Math.floor(r() * 1e9)).padStart(9, '0'), notes: '', createdAt: addDays(date, -90) }
      const a = book(c, date, (ago === 0 ? 540 : 600) + Math.floor(r() * room) * 15, 'done')
      if (!a) continue
      customers.push(c)
      billFor(a)
    }
  }

  // Today
  const regulars = customers.filter((_, i) => i % 4 !== 1 && i < 26)
  const todayTimes = [600, 630, 660, 705, 750, 840, 900, 930, 960, 990, 1050, 1080, 1140, 1170]
  todayTimes.forEach((t, k) => {
    const c = regulars[k % regulars.length]
    const a = book(c, T, t, 'booked')
    if (!a) return
    const end = t + a.mins
    if (end <= now) {
      if (k === 3) a.status = 'noshow'
      else {
        a.status = 'done'
        billFor(a)
      }
    } else if (t <= now) a.status = 'inchair'
    else if (k % 2 === 0) {
      a.status = 'confirmed'
      a.remindedAt = new Date().toISOString()
    }
  })
  // Walk-ins waiting right now (no stylist yet).
  ;[
    [customers[26], ['s3'], 14],
    [customers[27], ['s1'], 6],
    [customers[25], ['s5'], 3],
  ].forEach(([c, ids, waited]) => {
    appts.push({
      id: uid('a'),
      custId: c.id,
      serviceIds: ids,
      staffId: null,
      date: T,
      start: toHM(Math.max(0, now - waited)),
      mins: ids.reduce((n, id) => n + svc[id].mins, 0),
      price: ids.reduce((n, id) => n + svc[id].price, 0),
      status: 'waiting',
      source: 'walkin',
    })
  })
  for (let d = 1; d <= 6; d++) {
    const n = 4 + Math.floor(r() * 4)
    for (let k = 0; k < n; k++) {
      const c = regulars[(d * 5 + k) % regulars.length]
      book(c, addDays(T, d), 600 + Math.floor(r() * 36) * 15, r() < 0.3 ? 'confirmed' : 'booked')
    }
  }

  // Expenses, attendance and day closings for the past 60 days.
  for (let ago = 60; ago >= 0; ago--) {
    const date = addDays(T, -ago)
    const nExp = ago === 0 ? 2 : 1 + Math.floor(r() * 2)
    for (let k = 0; k < nExp; k++) {
      const [note, cat, lo, hi] = k === 0 ? EXPENSE_NOTES[0] : pick(EXPENSE_NOTES.slice(1))
      expenses.push({ id: uid('e'), date, note, cat, amt: Math.round((lo + r() * (hi - lo)) / 10) * 10 })
    }
    attendance[date] = Object.fromEntries(staff.map((s) => [s.id, ago > 0 && r() < 0.06 ? 'a' : 'p']))
    if (ago > 0) {
      const cash = bills.filter((b) => b.date === date).reduce((n, b) => n + (b.pay.cash || 0), 0)
      const exp = expenses.filter((e) => e.date === date).reduce((n, e) => n + e.amt, 0)
      const expected = SALON.openingCash + cash - exp
      const diff = r() < 0.15 ? -pick([50, 100, 20]) : 0
      closings[date] = { expected, counted: expected + diff, diff, at: '21:05' }
    }
  }

  return { v: 5, bid, seedDate: T, salon: { ...SALON, area: cfg.area, prefix: cfg.prefix, counterPin: cfg.counterPin || SALON.counterPin }, services, staff, products, customers, appts, bills, expenses, closings, attendance, winback: {} }
}

// A new branch the owner adds: same services and prices, no data yet.
function makeEmpty(bid, info, from) {
  const base = from || makeSeed('b1')
  return {
    v: 5,
    bid,
    seedDate: todayStr(),
    salon: { ...base.salon, name: info.name || base.salon.name, area: info.area || '', phone: info.phone || base.salon.phone, prefix: info.prefix || 'AM' + Math.floor(Math.random() * 90 + 10), counterPin: String(Math.floor(Math.random() * 9000) + 1000) },
    services: base.services.map((x) => ({ ...x })),
    staff: [],
    products: base.products.map((x) => ({ ...x, stock: 0 })),
    customers: [],
    appts: [],
    bills: [],
    expenses: [],
    closings: {},
    attendance: {},
    winback: {},
  }
}

// Demo data is anchored to "today": on a later day, move every date forward so the diary is never empty.
function rollForward(s) {
  const T = todayStr()
  if (!s.seedDate || s.seedDate === T) return s
  const n = daysBetween(s.seedDate, T)
  if (n <= 0) return s
  const mapKeys = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [addDays(k, n), v]))
  return {
    ...s,
    seedDate: T,
    appts: s.appts.map((a) => ({ ...a, date: addDays(a.date, n) })),
    bills: s.bills.map((b) => ({ ...b, date: addDays(b.date, n) })),
    expenses: s.expenses.map((e) => ({ ...e, date: addDays(e.date, n) })),
    customers: s.customers.map((c) => ({ ...c, createdAt: addDays(c.createdAt, n) })),
    closings: mapKeys(s.closings),
    attendance: mapKeys(s.attendance),
    winback: Object.fromEntries(Object.entries(s.winback || {}).map(([k, v]) => [k, addDays(v, n)])),
  }
}

// Data of one branch (each branch is saved separately in this browser).
export function loadBranch(bid) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY + bid))
    if (s && s.v === 5) {
      // Every PIN must be unique across branches (one PIN pad for the whole team).
      if (bid === 'b2' && s.salon.counterPin === '0000') s.salon.counterPin = '9999'
      return rollForward(s)
    }
  } catch {
    /* fall through to a fresh seed */
  }
  const fresh = BRANCH_SEED[bid] ? makeSeed(bid) : makeEmpty(bid, {})
  localStorage.setItem(KEY + bid, JSON.stringify(fresh))
  return fresh
}

function readBranches() {
  try {
    const b = JSON.parse(localStorage.getItem(BRANCHES_KEY))
    if (Array.isArray(b) && b.length) return b
  } catch {
    /* default list */
  }
  return DEFAULT_BRANCHES
}

// Today's numbers for one branch's data (used by the owner's all-branches view).
export function branchToday(d) {
  const T = todayStr()
  const bills = d.bills.filter((b) => b.date === T)
  const month = T.slice(0, 7)
  return {
    total: bills.reduce((n, b) => n + b.total, 0),
    customers: new Set(bills.map((b) => b.custId || b.id)).size,
    month: d.bills.filter((b) => b.date.startsWith(month)).reduce((n, b) => n + b.total, 0),
    inChair: d.appts.filter((a) => a.date === T && a.status === 'inchair').length,
    waiting: d.appts.filter((a) => a.date === T && a.status === 'waiting').length,
    chairs: d.staff.filter((x) => x.active !== false).length,
  }
}

export const OPEN_STATUSES = ['booked', 'confirmed', 'waiting', 'inchair']

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [branches, setBranches] = useState(readBranches)
  const [s, setS] = useState(() => {
    const cur = localStorage.getItem(CUR_KEY)
    return loadBranch(readBranches().some((b) => b.id === cur) ? cur : readBranches()[0].id)
  })
  useEffect(() => {
    localStorage.setItem(KEY + s.bid, JSON.stringify(s))
    localStorage.setItem(CUR_KEY, s.bid)
  }, [s])
  useEffect(() => {
    localStorage.setItem(BRANCHES_KEY, JSON.stringify(branches))
  }, [branches])

  const api = useMemo(() => {
    const T = todayStr()
    const svcById = Object.fromEntries(s.services.map((x) => [x.id, x]))
    const staffById = Object.fromEntries(s.staff.map((x) => [x.id, x]))
    const custById = Object.fromEntries(s.customers.map((x) => [x.id, x]))
    const prodById = Object.fromEntries(s.products.map((x) => [x.id, x]))

    const stats = {}
    for (const c of s.customers) stats[c.id] = { visits: 0, spent: 0, last: null, next: null, noshows: 0 }
    for (const a of s.appts) {
      const st = stats[a.custId]
      if (!st) continue
      if (a.status === 'done') {
        st.visits++
        st.spent += a.price
        if (!st.last || a.date > st.last) st.last = a.date
      } else if (a.status === 'noshow') st.noshows++
      else if ((a.status === 'booked' || a.status === 'confirmed') && a.date >= T) {
        if (!st.next || a.date < st.next.date || (a.date === st.next.date && a.start < st.next.start)) st.next = a
      }
    }

    const dueForVisit = s.customers
      .filter((c) => {
        const st = stats[c.id]
        if (!st.last || st.next) return false
        if (daysBetween(st.last, T) < s.salon.winbackDays) return false
        const sent = s.winback[c.id]
        return !sent || daysBetween(sent, T) >= 30
      })
      .sort((a, b) => (stats[a.id].last < stats[b.id].last ? -1 : 1))

    const lowStock = s.products.filter((p) => p.stock <= p.low)
    const billNo = (b) => `${s.salon.prefix}-${String(s.bills.indexOf(b) + 1001)}`

    // Totals for a set of bills.
    const sumBills = (list) => {
      const t = { total: 0, cash: 0, upi: 0, card: 0, count: list.length, discount: 0, gst: 0 }
      for (const b of list) {
        t.total += b.total
        t.cash += b.pay.cash || 0
        t.upi += b.pay.upi || 0
        t.card += b.pay.card || 0
        t.discount += b.discount || 0
        t.gst += b.gst || 0
      }
      return t
    }

    // Service sales and commission per staff member between two dates (inclusive).
    const staffEarnings = (from, to) => {
      const out = Object.fromEntries(s.staff.map((x) => [x.id, { services: 0, sales: 0, products: 0, commission: 0, clients: new Set() }]))
      for (const b of s.bills) {
        if (b.date < from || b.date > to) continue
        for (const i of b.items) {
          const o = out[i.staffId]
          if (!o) continue
          if (i.kind === 'svc') {
            o.services += i.qty
            o.sales += i.price * i.qty
          } else o.products += i.price * i.qty
          o.clients.add(b.id)
        }
      }
      for (const st of s.staff) {
        const o = out[st.id]
        o.commission = Math.round((o.sales * (st.commission || 0)) / 100)
        o.clients = o.clients.size
      }
      return out
    }

    const set = (fn) => setS((prev) => ({ ...prev, ...fn(prev) }))

    return {
      ...s,
      branchId: s.bid,
      branches,
      branch: branches.find((b) => b.id === s.bid) || { id: s.bid, name: s.salon.name, area: s.salon.area },
      // Data of any branch; the open one comes from memory.
      dataOf: (bid) => (bid === s.bid ? s : loadBranch(bid)),
      switchBranch(bid) {
        if (bid !== s.bid) setS(loadBranch(bid))
      },
      addBranch(info) {
        const id = uid('b')
        localStorage.setItem(KEY + id, JSON.stringify(makeEmpty(id, info, s)))
        setBranches((b) => [...b, { id, name: info.name || s.salon.name, area: info.area || '' }])
        return id
      },
      svcById,
      staffById,
      custById,
      prodById,
      stats,
      dueForVisit,
      lowStock,
      billNo,
      sumBills,
      staffEarnings,
      svcName: (id, lang) => (lang === 'ta' && svcById[id]?.ta) || svcById[id]?.name || '',
      prodName: (id, lang) => (lang === 'ta' && prodById[id]?.ta) || prodById[id]?.name || '',
      addAppt(a) {
        const id = uid('a')
        set((p) => ({ appts: [...p.appts, { status: 'booked', source: 'phone', ...a, id }] }))
        return id
      },
      updateAppt(id, patch) {
        set((p) => ({ appts: p.appts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
      },
      addCustomer(c) {
        const id = uid('c')
        set((p) => ({ customers: [...p.customers, { notes: '', gender: 'm', createdAt: todayStr(), ...c, id }] }))
        return id
      },
      updateCustomer(id, patch) {
        set((p) => ({ customers: p.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
      },
      // Save a bill: reduces stock for products sold and closes the linked visit.
      addBill(b) {
        const id = uid('b')
        const bill = { ...b, id, date: todayStr(), time: toHM(nowMin()) }
        set((p) => {
          const sold = {}
          for (const i of bill.items) if (i.kind === 'prod') sold[i.ref] = (sold[i.ref] || 0) + i.qty
          const main = Object.entries(bill.pay).sort((x, y) => y[1] - x[1])[0]?.[0] || 'cash'
          return {
            bills: [...p.bills, bill],
            products: p.products.map((x) => (sold[x.id] ? { ...x, stock: Math.max(0, x.stock - sold[x.id]) } : x)),
            appts: bill.apptId
              ? p.appts.map((a) => (a.id === bill.apptId ? { ...a, status: 'done', billId: id, price: bill.total, paid: main } : a))
              : p.appts,
          }
        })
        return id
      },
      setSalon(patch) {
        set((p) => ({ salon: { ...p.salon, ...patch } }))
        if (patch.name || patch.area !== undefined)
          setBranches((list) => list.map((b) => (b.id === s.bid ? { ...b, name: patch.name ?? b.name, area: patch.area ?? b.area } : b)))
      },
      saveService(x) {
        set((p) =>
          x.id && p.services.some((v) => v.id === x.id)
            ? { services: p.services.map((v) => (v.id === x.id ? { ...v, ...x } : v)) }
            : { services: [...p.services, { cat: 'hair', ...x, id: uid('s') }] },
        )
      },
      removeService(id) {
        set((p) => ({ services: p.services.filter((v) => v.id !== id) }))
      },
      saveStaff(x) {
        set((p) =>
          x.id && p.staff.some((v) => v.id === x.id)
            ? { staff: p.staff.map((v) => (v.id === x.id ? { ...v, ...x } : v)) }
            : { staff: [...p.staff, { active: true, color: '#8a6d5a', commission: 25, ...x, id: uid('t') }] },
        )
      },
      setAttendance(date, staffId, val) {
        set((p) => ({ attendance: { ...p.attendance, [date]: { ...(p.attendance[date] || {}), [staffId]: val } } }))
      },
      saveProduct(x) {
        set((p) =>
          x.id && p.products.some((v) => v.id === x.id)
            ? { products: p.products.map((v) => (v.id === x.id ? { ...v, ...x } : v)) }
            : { products: [...p.products, { kind: 'use', unit: 'pc', low: 2, ...x, id: uid('p') }] },
        )
      },
      adjustStock(id, delta) {
        set((p) => ({ products: p.products.map((v) => (v.id === id ? { ...v, stock: Math.max(0, v.stock + delta) } : v)) }))
      },
      addExpense(e) {
        set((p) => ({ expenses: [...p.expenses, { cat: 'other', ...e, id: uid('e'), date: todayStr() }] }))
      },
      removeExpense(id) {
        set((p) => ({ expenses: p.expenses.filter((e) => e.id !== id) }))
      },
      closeDay(date, rec) {
        set((p) => ({ closings: { ...p.closings, [date]: { ...rec, at: toHM(nowMin()) } } }))
      },
      reopenDay(date) {
        set((p) => {
          const c = { ...p.closings }
          delete c[date]
          return { closings: c }
        })
      },
      markWinback(custId) {
        set((p) => ({ winback: { ...p.winback, [custId]: todayStr() } }))
      },
      reset() {
        setS(BRANCH_SEED[s.bid] ? makeSeed(s.bid) : makeEmpty(s.bid, s.salon))
      },
    }
  }, [s, branches])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export const isNow = (a) => a.status === 'inchair'
