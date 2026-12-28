// Input: finalized getSignaturesForAddress entry and corresponding jsonParsed getTransaction.
export const mint = '5DGb741ZswU4yYHYw6DU68Mu82qksgxgu4UbdcbSoLLC'
export const owner = 'HsUbprhaEL47WN2Lvx84XXqeeWt3C5R9oPKETrsNdSdV'
export const account = 'HxHLhQTukPtbawWpcNL5kb7Fw9LD2NF1cfDq4TKj55DV'
const token = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'
const pool = 'pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA'
export function classify(entry, tx) {
  if (entry.confirmationStatus!=='finalized' || entry.err!==null || tx?.meta?.err!==null ||
      tx.slot!==entry.slot || tx.blockTime!==entry.blockTime || !Number.isSafeInteger(tx.blockTime) ||
      tx.transaction.signatures[0]!==entry.signature) return null
  const {message} = tx.transaction
  if (!message.accountKeys.some(k=>k.pubkey===owner && k.signer)) return null
  const balance = rows => rows.find(r=>message.accountKeys[r.accountIndex]?.pubkey===account &&
    r.owner===owner && r.mint===mint && r.uiTokenAmount.decimals===6)?.uiTokenAmount.amount
  const before=balance(tx.meta.preTokenBalances), after=balance(tx.meta.postTokenBalances)
  if (!before || !after) return null
  const change=BigInt(after)-BigInt(before)
  const inner=tx.meta.innerInstructions ?? []
  const instructions=[...message.instructions,...inner.flatMap(i=>i.instructions)]
  const spl = instructions.filter(i=>i.programId===token && i.parsed?.info?.mint===mint)
  let action
  if (change<0n && spl.some(i=>{
    const {type,info}=i.parsed
    return ['burn','burnChecked'].includes(type) && info.account===account && info.authority===owner &&
      (info.amount ?? info.tokenAmount?.amount)===String(-change)
  })) action='Burn'
  if (change>0n && tx.meta.logMessages?.some(l=>/^Program log: Instruction: Buy(ExactQuoteIn)?$/.test(l)) &&
      inner.some(g=>g.instructions.some((i,n)=>{
        const parent=i.stackHeight===2 ? message.instructions[g.index] :
          g.instructions.slice(0,n).findLast(p=>p.stackHeight<i.stackHeight)
        return parent?.programId===pool &&
        i.programId===token && i.parsed?.type==='transferChecked' && i.parsed.info.mint===mint &&
        i.parsed.info.destination===account && i.parsed.info.tokenAmount.decimals===6 &&
        i.parsed.info.tokenAmount.amount===String(change)}))) action='Buyback'
  if (!action) return null
  return {utc:new Date(tx.blockTime*1000).toISOString(),slot:tx.slot,action,
    amountRaw:String(change<0n?-change:change),signature:entry.signature}
}
