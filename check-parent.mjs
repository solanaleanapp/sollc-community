import {observer} from './observer.mjs'
const slot = process.argv[2]
if (slot !== undefined && !/^[0-9]+$/.test(slot)) throw Error('Provide a numeric slot')
console.log(await observer().checkParent(slot === undefined ? undefined : Number(slot)))
