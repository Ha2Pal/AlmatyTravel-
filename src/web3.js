import { BrowserProvider, Contract, getAddress, isAddress, keccak256, toUtf8Bytes, parseUnits, formatUnits, verifyMessage } from 'ethers'
import { injectedWallet, connectWallet, readConfig, saveReceipt, states } from './journal'

const abi = [
  'function manager() view returns(address)', 'function token() view returns(address)',
  'function bookingByHash(address,bytes32) view returns(uint256)',
  'function bookings(uint256) view returns(address guest,uint256 productId,uint256 startDate,uint256 groupSize,bytes32 detailsHash,uint256 total,uint256 deposit,uint8 status)',
  'function requestBooking(uint256,uint256,uint256,bytes32) returns(uint256)',
  'function quote(uint256,uint256)', 'function pay(uint256)', 'function complete(uint256)', 'function cancel(uint256)'
]
const erc20 = ['function decimals() view returns(uint8)','function symbol() view returns(string)','function allowance(address,address) view returns(uint256)','function approve(address,uint256) returns(bool)']

async function context(config, signing = false) {
  const injected = injectedWallet()
  if (!injected) throw new Error('NO_WALLET')
  if (!isAddress(config?.address)) throw new Error('INVALID_ADDRESS')
  const provider = new BrowserProvider(injected)
  const chainId = (await provider.getNetwork()).chainId.toString()
  if (chainId !== config.chainId) throw new Error('WRONG_NETWORK')
  const address = getAddress(config.address)
  if ((await provider.getCode(address)) === '0x') throw new Error('NO_CONTRACT')
  const signer = signing ? await provider.getSigner(await connectWallet()) : null
  const contract = new Contract(address, abi, signer || provider)
  const [manager, tokenAddress] = await Promise.all([contract.manager(),contract.token()])
  const token = new Contract(tokenAddress, erc20, signer || provider)
  const [symbol, decimals] = await Promise.all([token.symbol(),token.decimals()])
  return {address, chainId, provider, signer, contract, manager, token, symbol, decimals:Number(decimals)}
}
export async function validateConfig(address, chainId) {
  const c = await context({address, chainId})
  return {address:c.address, chainId:c.chainId, symbol:c.symbol}
}
export async function requestViaWallet(draft) {
  const walletAddress = await connectWallet()
  const provider = new BrowserProvider(injectedWallet())
  const chainId = (await provider.getNetwork()).chainId.toString()
  const details = JSON.stringify({domain:location.origin,reference:draft.reference,name:draft.name,date:draft.date,productId:draft.productId,guests:draft.guests,format:draft.format,transfer:draft.transfer,currency:draft.currency,total:draft.total,walletAddress,chainId})
  const detailsHash = keccak256(toUtf8Bytes(details))
  const row = {...draft, walletAddress, chainId, detailsHash, details, txHash:null}
  const config = readConfig()
  if (!config) {
    const message = ['Kazakhstan Travel — booking request',location.origin,draft.reference,draft.date,'Group size: '+draft.guests,'Tour: '+draft.tourId,'Network: '+chainId,'Details: '+detailsHash,'No payment or token approval.'].join('\n')
    const signer = await provider.getSigner(walletAddress)
    const signature = await signer.signMessage(message)
    if (getAddress(verifyMessage(message,signature)) !== getAddress(walletAddress)) throw new Error('ACCOUNT_CHANGED')
    return saveReceipt({...row,method:'signature',signature,message,status:'Requested'})
  }
  const c = await context(config,true)
  if(getAddress(await c.signer.getAddress()) !== getAddress(walletAddress)) throw new Error('ACCOUNT_CHANGED')
  const startDate = Math.floor(Date.parse(draft.date+'T00:00:00+05:00')/1000)
  const tx = await c.contract.requestBooking(draft.productId,startDate,draft.guests,detailsHash)
  const pending = saveReceipt({...row, method:'escrow', contractAddress:c.address, txHash:tx.hash,status:'Pending'})
  await tx.wait()
  return syncReceipt(pending)
}
export async function syncReceipt(row) {
  const c = await context({address:row.contractAddress,chainId:row.chainId})
  const id = await c.contract.bookingByHash(row.walletAddress,row.detailsHash)
  if(!id) {
    const mined = await c.provider.getTransactionReceipt(row.txHash)
    if(mined?.status===0) return saveReceipt({...row,status:'Failed'})
    return row
  }
  const b = await c.contract.bookings(id)
  return saveReceipt({...row, bookingId:String(id), status:states[Number(b.status)],token:c.symbol,tokenAddress:await c.token.getAddress(),manager:c.manager,
    tokenTotal:formatUnits(b.total,c.decimals),tokenDeposit:formatUnits(b.deposit,c.decimals)})
}
export async function changeBooking(row, action, amount) {
  const c = await context({address:row.contractAddress,chainId:row.chainId},true)
  const id = BigInt(row.bookingId)
  const b = await c.contract.bookings(id)
  const account = getAddress(await c.signer.getAddress())
  if (b.guest !== getAddress(row.walletAddress) || b.detailsHash !== row.detailsHash) throw new Error('BOOKING_MISMATCH')
  const isManager = account === c.manager
  const isGuest = account === b.guest
  const status = states[Number(b.status)]
  let tx
  if(action==='quote' && isManager && status==='Requested') {
    const total = parseUnits(amount,c.decimals)
    if(total<=0n) throw new Error('INVALID_AMOUNT')
    tx=await c.contract.quote(id,total)
  } else if(action==='pay' && isGuest && status==='Quoted') {
    if(row.tokenDeposit !== formatUnits(b.deposit,c.decimals)) throw new Error('REFRESH')
    const allowance = await c.token.allowance(account,c.address)
    if(allowance < b.deposit) {
      const approval=await c.token.approve(c.address,b.deposit)
      await approval.wait()
    }
    tx=await c.contract.pay(id)
  } else if(action==='complete' && isManager && status==='Paid') tx=await c.contract.complete(id)
  else if(action==='cancel' && (isManager || isGuest) && ['Requested','Quoted','Paid'].includes(status)) tx=await c.contract.cancel(id)
  else throw new Error('ROLE_OR_STATE')
  const pending = saveReceipt({...row,lastTxHash:tx.hash})
  await tx.wait()
  return syncReceipt(pending)
}