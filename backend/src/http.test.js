import test from 'node:test'
import assert from 'node:assert/strict'
import {cors} from './middleware/http.js'
const allowed='https://cafe.netlify.app'
function run(origin,method='GET'){
 const result={headers:{},status:200,next:false};const req={get:()=>origin,method};const res={vary(){},set(k,v){result.headers[k]=v;return this},status(n){result.status=n;return this},json(data){result.data=data;return this},end(){return this}}
 cors(new Set([allowed]))(req,res,()=>{result.next=true});return result
}
test('allows configured frontend and Authorization preflight',()=>{const r=run(allowed,'OPTIONS');assert.equal(r.status,204);assert.equal(r.headers['Access-Control-Allow-Origin'],allowed);assert.match(r.headers['Access-Control-Allow-Headers'],/Authorization/);assert.equal(r.next,false)})
test('rejects unapproved frontend origins',()=>{const r=run('https://other.example');assert.equal(r.status,403);assert.equal(r.next,false)})
test('allows direct clients without Origin (auth still required)',()=>{assert.equal(run(undefined).next,true);assert.equal(run(allowed).next,true)})
