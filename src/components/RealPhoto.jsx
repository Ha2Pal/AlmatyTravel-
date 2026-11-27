import { useState } from 'react'
import { MapPin, MountainSnow } from 'lucide-react'

export default function RealPhoto({ file, alt, coords, location = alt, lang, priority = false, className = '' }) {
  const [failed, setFailed] = useState(null)
  if (!file || failed === file) return <div className={'passport ' + className} role="img" aria-label={alt}>
    <MountainSnow size={42} strokeWidth={1.1}/><strong>{location}</strong>
    <span><MapPin size={13}/>{coords}</span><small>{lang === 'ru' ? 'ОРИГИНАЛ ФОТО' : 'ORIGINAL PHOTO'} • KAZAKHSTAN TRAVEL</small>
  </div>
  return <img className={'real-photo ' + className} src={'/images/' + file + '.jpg'} alt={alt}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" onError={() => setFailed(file)} />
}
