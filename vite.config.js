import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile, link, unlink } from 'node:fs/promises'
import path from 'node:path'
import { almatyToday, quote, rates, tours } from './src/data.js'

const storage = path.resolve(process.env.KT_BOOKINGS_DIR || '.bookings')
const isText = (v,limit) => typeof v === 'string' && v.trim().length > 0 && v.length <= limit

function valid({ key, trip, guest, lang, currency }) {
  if (!trip || !guest || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(key)) return false
  const date = new Date(guest.date + 'T12:00:00Z')
  return ['en','ru'].includes(lang) && Object.hasOwn(rates,currency) &&
    tours.some(t => t.id === trip.tourId) && ['jeep','bus'].includes(trip.format) &&
    Number.isInteger(trip.guests) && trip.guests >= 1 && trip.guests <= 15 &&
    ['hotel','airport'].includes(trip.transfer) && ['WhatsApp','Telegram','Email'].includes(guest.channel) &&
    isText(guest.name,80) && isText(guest.country,80) && isText(guest.contact,120) &&
    (guest.wish === undefined || guest.wish === '' || isText(guest.wish,300)) &&
    (guest.channel !== 'Email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.contact)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(guest.date) && Number.isFinite(date.getTime()) &&
    date.toISOString().startsWith(guest.date) && guest.date >= almatyToday()
}

async function saveRequest(payload) {
  await mkdir(storage,{ recursive:true })
  const finalFile = path.join(storage,payload.key + '.json')
  const reference = 'KT-' + randomUUID().slice(0,8).toUpperCase()
  const temp = path.join(storage,randomUUID() + '.tmp')
  const record = { ...payload, reference, createdAt:new Date().toISOString(), usd:quote(payload.trip), exchangeRate:rates[payload.currency] }
  await writeFile(temp,JSON.stringify(record,null,2),{flag:'wx',mode:0o600})
  try {
    await link(temp,finalFile)
    return reference
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    return JSON.parse(await readFile(finalFile,'utf8')).reference
  } finally { await unlink(temp) }
}

async function listBookingSummaries() {
  let entries
  try {
    entries = await readdir(storage, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
  const bookings = []
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue
    const record = JSON.parse(await readFile(path.join(storage, entry.name), 'utf8'))
    bookings.push({
      reference: record.reference,
      createdAt: record.createdAt,
      tourId: record.trip.tourId,
      format: record.trip.format,
      guests: record.trip.guests,
      currency: record.currency,
      total: record.usd.total * record.exchangeRate
    })
  }
  return bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function bookingApi(server) {
  server.middlewares.use('/api/bookings',async (req,res) => {
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    function reply(status,body) { res.statusCode=status;res.end(JSON.stringify(body)) }
    if (req.method === 'GET') {
      try { return reply(200, { bookings: await listBookingSummaries() }) }
      catch { return reply(500, { error: 'Unable to load bookings' }) }
    }
    if(req.method !== 'POST') return reply(405,{ error:'GET or POST required' })
    if(!req.headers['content-type']?.startsWith('application/json')) return reply(415,{ error:'JSON required' })
    if(req.headers.origin && (!URL.canParse(req.headers.origin) || new URL(req.headers.origin).host !== req.headers.host)) return reply(403,{error:'Invalid origin'})
    let size=0
    const chunks=[]
    try {
      for await(const chunk of req) {
        size+=chunk.length
        if(size>8192) return reply(413,{error:'Request too large'})
        chunks.push(chunk)
      }
      let data
      try { data=JSON.parse(Buffer.concat(chunks).toString()) } catch { return reply(400,{error:'Invalid JSON'}) }
      if(!data || !valid(data)) return reply(422,{error:'Invalid tour request'})
      reply(201,{reference:await saveRequest(data)})
    } catch { reply(500,{error:'Unable to save the request'}) }
  })
}

export default defineConfig({
  plugins:[react(),tailwindcss(),{name:'tour-requests',configureServer:bookingApi,configurePreviewServer:bookingApi}],
  server:{host:'127.0.0.1',fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.bookings/**','**/work/**','**/outputs/**']}},
  preview:{host:'0.0.0.0',port:Number(process.env.PORT)||4173,allowedHosts:['almaty-travel-q9aa.onrender.com']}
})
