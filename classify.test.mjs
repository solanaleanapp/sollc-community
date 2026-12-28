import test from 'node:test'
import assert from 'node:assert/strict'
import {classify,owner,account,mint} from './classify.mjs'
const entry={signature:'sample',err:null,slot:8,blockTime:1,confirmationStatus:'finalized'}
const programId='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'
const pool='pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA'
const bal=amount=>[{accountIndex:1,owner,mint,uiTokenAmount:{amount,decimals:6}}]
function fixture() {
  const accountKeys=[{pubkey:owner,signer:true},{pubkey:account}]
  const transfer={programId,stackHeight:2,parsed:{type:'transferChecked',info:{mint,destination:account,tokenAmount:{amount:'5',decimals:6}}}}
  return {slot:8,blockTime:1,transaction:{signatures:['sample'],message:{accountKeys,instructions:[{programId:pool}]}},
    meta:{err:null,preTokenBalances:bal('0'),postTokenBalances:bal('5'),logMessages:['Program log: Instruction: BuyExactQuoteIn'],innerInstructions:[{index:0,instructions:[transfer]}]}}
}
test('counts a matching purchase',()=>assert.equal(classify(entry,fixture()).amountRaw,'5'))
test('excludes an unrelated transfer',()=>{
  const tx=fixture()
  tx.transaction.message.instructions[0].programId='other'
  assert.equal(classify(entry,tx),null)
})
test('matches a nested swap only under its parent',()=>{
  const tx=fixture(), group=tx.meta.innerInstructions[0].instructions
  tx.transaction.message.instructions[0].programId='router'
  group[0].stackHeight=3
  group.unshift({programId:pool,stackHeight:2})
  assert.equal(classify(entry,tx).action,'Buyback')
  group.splice(1,0,{programId:'other',stackHeight:2})
  assert.equal(classify(entry,tx),null)
})
test('requires finality, success and creator signature',()=>{
  const tx=fixture()
  assert.equal(classify({...entry,confirmationStatus:'confirmed'},tx),null)
  tx.meta.err={}
  assert.equal(classify(entry,tx),null)
  tx.meta.err=null
  tx.transaction.message.accountKeys[0].signer=false
  assert.equal(classify(entry,tx),null)
})
test('requires exact burn delta and authority',()=>{
  const tx=fixture()
  const info={account,authority:owner,mint,amount:'5'}
  tx.meta.innerInstructions=[]
  tx.meta.preTokenBalances=bal('10')
  tx.transaction.message.instructions=[{programId,parsed:{type:'burn',info}}]
  assert.equal(classify(entry,tx).action,'Burn')
  info.amount='6'
  assert.equal(classify(entry,tx),null)
  info.amount='5'
  info.authority='other'
  assert.equal(classify(entry,tx),null)
})
