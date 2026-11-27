import { useEffect, useRef, useState } from 'react'
import { X, MapPin, Clock3, Check, MessageCircle, CheckCircle2, Route, CarFront, BusFront } from 'lucide-react'
import { almatyToday, company, formatAmount, tours, quote } from '../data'

function DialogFrame({ t, onClose, className, children }) {
  const ref=useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      trigger?.focus()
    }
  }, [])
  function dismissBackdrop(e) {
    if (e.target !== ref.current) return
    const {left, right, top, bottom} = ref.current.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) onClose()
  }
  return <dialog ref={ref} className={className} aria-labelledby="dialog-title" onCancel={onClose} onClick={dismissBackdrop}>
    <button className="dialog-close" aria-label={t('Close','Закрыть')} onClick={onClose}><X size={20}/></button>
    {children}
  </dialog>
}

export function ManagerDialog({ t, lang, onClose }) {
  const [bookings, setBookings] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setFailed(false)
      try {
        const response = await fetch('/api/bookings', { signal: controller.signal })
        if (!response.ok) throw new Error('Request failed')
        const { bookings } = await response.json()
        setBookings(bookings)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    load()
    return () => controller.abort()
  }, [attempt])
  return <DialogFrame {...{t, onClose}} className="manager-dialog">
    <h2 id="dialog-title">{t('Booking requests (demo)', 'Заявки менеджера (демо)')}</h2>
    {failed ? <div role="alert"><p>{t('Could not load saved requests.', 'Не удалось загрузить заявки.')}</p>
      <button className="btn outlined" onClick={() => setAttempt(attempt+1)}>{t('Try again','Повторить')}</button></div>
      : !bookings ? <p role="status">{t('Loading requests…','Загрузка заявок…')}</p>
      : bookings.length === 0 ? <p>{t('No saved requests yet.', 'Сохранённых заявок пока нет.')}</p>
      : <div className="manager-table"><table>
        <thead><tr>{[t('Booking number','Номер брони'),t('Tour','Тур'),t('Transport','Транспорт'),t('Guests','Гости'),t('Currency','Валюта'),t('Total','Итого')].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{bookings.map(row => {
          const tour = tours.find(item => item.id === row.tourId)
          const jeep = row.format === 'jeep'
          const Vehicle = jeep ? CarFront : BusFront
          return <tr key={row.reference}>
            <th scope="row">{row.reference}</th><td>{tour?.name[lang] ?? row.tourId}</td>
            <td><span><Vehicle size={16}/>{jeep ? t('Private 4×4','Джип 4×4') : tour?.minibus ? t('Group minibus','Групповой минивэн') : t('Group bus','Групповой автобус')}</span></td>
            <td>{row.guests}</td><td>{row.currency}</td>
            <td>{formatAmount(row.total, row.currency, lang)}</td>
          </tr>
        })}</tbody>
      </table></div>}
  </DialogFrame>
}

export default function TripDialog({ mode, initial, t, lang, currency, price, onClose, onBook }) {
  const requestKey=useRef(crypto.randomUUID())
  const [trip,setTrip]=useState(initial)
  const [guest,setGuest]=useState({name:'',country:'',channel:'WhatsApp',contact:'',date:'',wish:''})
  const [refNo,setRefNo]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  const tour=tours.find(item=>item.id===trip.tourId)
  const total=price(quote(trip).total)
  const fill=(key,val)=>setGuest(prev=>({...prev,[key]:val}))
  const message = [
    t('Hello! I would like to book ', 'Здравствуйте! Хочу забронировать ') + tour.name[lang] + '.',
    refNo && t('Booking number: ', 'Номер брони: ') + refNo,
    t('Transport: ', 'Транспорт: ') + (trip.format === 'jeep' ? t('private 4×4', 'джип 4×4') : t('group bus', 'групповой автобус')),
    t('Guests: ', 'Гости: ') + trip.guests,
    t('Pickup: ', 'Встреча: ') + (trip.transfer === 'hotel' ? t('hotel', 'отель') : t('airport', 'аэропорт')),
    t('Group total: ', 'Итого за группу: ') + total + ' (' + currency + ')',
    guest.date && t('Tour date: ', 'Дата тура: ') + guest.date,
    guest.name && t('Name: ', 'Имя: ') + guest.name,
    guest.country && t('Country: ', 'Страна: ') + guest.country,
    guest.contact && guest.channel + ': ' + guest.contact,
    guest.wish && t('One free wish: ', 'Пожелание к поездке: ') + guest.wish
  ].filter(Boolean).join('\n')
  async function submit(e) {
    e.preventDefault()
    if(busy)return
    const submittedGuest={...guest,wish:guest.wish.trim(),date:new FormData(e.currentTarget).get('date')}
    setGuest(submittedGuest)
    setBusy(true);setError(false)
    try {
      const res=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({trip,guest:submittedGuest,lang,currency,key:requestKey.current})})
      if(!res.ok)throw new Error('Booking failed')
      const data=await res.json()
      setRefNo(data.reference)
    } catch { setError(true) } finally { setBusy(false) }
  }
  const wa=<a className="btn outlined" href={company.whatsapp+'?text='+encodeURIComponent(message)} target="_blank" rel="noreferrer"><MessageCircle size={17}/>{t('Message on WhatsApp','Написать в WhatsApp')}</a>
  return <DialogFrame {...{t, onClose}}>
    {mode==='program'?<><div className="eyebrow"><Route size={15}/>{t('HOURLY ITINERARY','ПРОГРАММА ПО ЧАСАМ')}</div><h2 id="dialog-title">{tour.name[lang]}</h2>
      <div className="modal-meta"><span><Clock3/>{tour.duration[lang]}</span><span><MapPin/>≈ {tour.km} {t('km from Almaty','км от Алматы')}</span></div><p>{tour.detail[lang]}</p><ol className="timeline">{tour.plan.map((row,i)=><li key={i}><time>{row.time}</time><span>{row.place[lang]}</span></li>)}</ol>
      {tour.variant&&<p className="note">{tour.variant[lang]}</p>}<h3>{t('Included in this tour','Что включено')}</h3>{tour.included.map(item=><p className="included" key={item.en}><Check size={16}/>{item[lang]}</p>)}<p className="note">{t('Times are approximate. Confirm park fees, meals and access for your date with the manager.','Время ориентировочное. Входные билеты, питание и доступ на маршрут уточните у менеджера на вашу дату.')}</p><button className="btn amber" onClick={()=>onBook(trip)}>{t('Book this tour','Забронировать тур')}</button></>:
      refNo?<div className="success"><CheckCircle2 size={45}/><h2 id="dialog-title">{t('Request registered','Заявка зарегистрирована')}</h2><div className="reference">{refNo}</div><p>{tour.name[lang]} · {guest.date} · {total}</p><p>{t('Contact the manager with this number to confirm availability and your pickup time.','Сообщите номер менеджеру, чтобы подтвердить свободные места и время встречи.')}</p>{wa}<a href={'tel:'+company.tel}>{company.phone}</a><a href={'mailto:'+company.email}>{company.email}</a></div>:
      <><div className="eyebrow"><span/>{t('TOUR REQUEST','ЗАЯВКА НА ТУР')}</div><h2 id="dialog-title">{tour.name[lang]}</h2><form onSubmit={submit}>
      <div className="form-grid"><label className="field">{t('Your name','Имя')}<input autoComplete="given-name" required maxLength={80} value={guest.name} onChange={e=>fill('name',e.target.value)}/></label>
      <label className="field">{t('Country','Страна')}<input autoComplete="country-name" required maxLength={80} value={guest.country} onChange={e=>fill('country',e.target.value)}/></label>
      <label className="field">{t('Contact via','Способ связи')}<select value={guest.channel} onChange={e=>fill('channel',e.target.value)}>{['WhatsApp','Telegram','Email'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label className="field">{guest.channel==='Email'?t('Email address','Электронная почта'):guest.channel==='Telegram'?t('Telegram contact','Контакт Telegram'):t('WhatsApp number','Номер WhatsApp')}<input required maxLength={120} type={guest.channel==='Email'?'email':guest.channel==='WhatsApp'?'tel':'text'} value={guest.contact} onChange={e=>fill('contact',e.target.value)}/></label>
      <label className="field">{t('Tour date','Дата тура')}<input type="date" name="date" min={almatyToday()} required defaultValue={guest.date} onInput={e=>fill('date',e.currentTarget.value)} onBlur={e=>fill('date',e.currentTarget.value)}/></label>
      <label className="field">{t('Guests','Количество гостей')}<select value={trip.guests} onChange={e=>setTrip({...trip,guests:Number(e.target.value)})}>{Array.from({length:15},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
      <label className="field">{t('Travel style','Формат')}<select value={trip.format} onChange={e=>setTrip({...trip,format:e.target.value})}><option value="jeep">{t('Private jeep','Индивидуальный джип')}</option><option value="bus">{t('Group bus','Групповой автобус')}</option></select></label>
      <label className="field">{t('Pickup','Место встречи')}<select value={trip.transfer} onChange={e=>setTrip({...trip,transfer:e.target.value})}><option value="hotel">{t('Almaty hotel','Отель в Алматы')}</option><option value="airport">{t('Airport','Аэропорт')}</option></select></label>
      <label className="field wish-field">{t('One free wish for your trip (optional)','Одно пожелание к поездке (необязательно)')}<textarea maxLength={300} value={guest.wish} placeholder={t('A sunrise stop, extra time for photos, a special request…','Встреча рассвета, время для фотографий или особое пожелание…')} onChange={e=>fill('wish',e.target.value)}/></label></div>
      <div className="summary"><span>{t('Group total','Итого за группу')}</span><strong>{total}</strong></div>
      {error&&<p role="alert">{t('Could not register the request. Please retry or send the details on WhatsApp.','Не удалось зарегистрировать заявку. Попробуйте снова или отправьте данные в WhatsApp.')}</p>}
      <div className="modal-buttons"><button disabled={busy} className="btn amber" type="submit">{busy?t('Sending…','Отправляем…'):t('Send request','Отправить заявку')}</button>{wa}</div></form></>}
  </DialogFrame>
}
