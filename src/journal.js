const prefix = 'kt.booking.v1.'
const configKey = 'kt.escrow.v1'

export function saveReceipt(receipt) {
  localStorage.setItem(prefix + receipt.reference, JSON.stringify(receipt))
  window.dispatchEvent(new Event('kt-journal'))
  return receipt
}
export function receipts() {
  return Object.keys(localStorage).filter(key => key.startsWith(prefix)).flatMap(key => {
    try {
      const row = JSON.parse(localStorage.getItem(key))
      return row?.reference && row.createdAt ? [row] : []
    } catch { return [] }
  }).sort((a,b) => b.createdAt.localeCompare(a.createdAt))
}
export function readConfig() {
  const raw = localStorage.getItem(configKey)
  if (!raw) return null
  return JSON.parse(raw)
}
export function saveConfig(value) {
  if (value) localStorage.setItem(configKey, JSON.stringify(value))
  else localStorage.removeItem(configKey)
}
export function injectedWallet() {
  const injected = window.ethereum
  return injected?.providers?.find(p => p.isMetaMask) || (injected?.isMetaMask ? injected : null)
}
export async function connectWallet() {
  const wallet = injectedWallet()
  if (!wallet) throw new Error('NO_WALLET')
  const [address] = await wallet.request({ method:'eth_requestAccounts' })
  if (!address) throw new Error('NO_WALLET')
  return address
}
export const states = ['None','Requested','Quoted','Paid','Completed','Cancelled']
export function statusLabel(status, lang) {
  const labels = {Requested:'Заявка',Quoted:'Стоимость согласована',Paid:'Депозит внесён',Completed:'Завершено',Cancelled:'Отменено',Pending:'Ожидает подтверждения',Failed:'Транзакция отклонена'}
  return lang === 'ru' ? labels[status] || status : status
}