import assert from 'node:assert/strict'
import test from 'node:test'
import { eventSchema } from '../lib/event-validation.ts'
const valid = { domainId:'d0000000-0000-4000-8000-000000000001',name:'A curious night',summary:'Explore one big question.',description:'An open conversation about an unexpected idea.',coverAlt:'People talking',eventType:'Pub talk',amenities:['Parking'],capacity:30,price:250.50,startsAt:'2027-01-01T18:00:00+05:30',endsAt:'2027-01-01T20:00:00+05:30',venue:'A local bar',address:'Bengaluru, India',mapsUrl:'',bookingUrl:'https://example.com/tickets',speaker:'',speakerBio:'',inclusions:'',bookingTerms:'',ageRestriction:'',status:'PUBLISHED',soldOut:false }
test('published external event validates',()=>assert.equal(eventSchema.safeParse(valid).success,true))
test('draft can omit booking URL',()=>assert.equal(eventSchema.safeParse({...valid,status:'DRAFT',bookingUrl:''}).success,true))
for(const [name,change] of Object.entries({ 'missing published booking link':{bookingUrl:''},'unsafe booking protocol':{bookingUrl:'javascript:alert(1)'},'inverted dates':{endsAt:'2026-01-01T20:00:00+05:30'},'negative capacity':{capacity:-1},'fractional seats':{capacity:1.5},'negative price':{price:-1},'fractional paise':{price:1.001},'unknown amenity':{amenities:['Made up']},'invalid status':{status:'HIDDEN'}})) test(name,()=>assert.equal(eventSchema.safeParse({...valid,...change}).success,false))
test('multiple named booking platforms validate',()=>assert.equal(eventSchema.safeParse({...valid,bookingUrl:'',bookingLinks:[{label:'Book on platform one',url:'https://example.com/one'},{label:'Book on platform two',url:'https://example.org/two'}]}).success,true))
test('reject unsafe additional booking link',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:[{label:'Unsafe',url:'javascript:alert(1)'}]}).success,false))
test('reject unnamed booking button',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:[{label:'',url:'https://example.com'}]}).success,false))
test('reject more than ten booking platforms',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:Array.from({length:11},()=>({label:'Book',url:'https://example.com'}))}).success,false))
const concept = {...valid,status:'COMING_SOON',capacity:'',price:'',startsAt:'',endsAt:'',venue:'',address:'',bookingUrl:''}
test('coming soon saves without finalized logistics or booking link',()=>{const result=eventSchema.safeParse(concept);assert.equal(result.success,true);assert.equal(result.data.startsAt,null);assert.equal(result.data.price,null);assert.equal(result.data.capacity,null)})
for(const field of ['startsAt','endsAt','capacity','price','venue','address']) test(`publishing requires ${field}`,()=>assert.equal(eventSchema.safeParse({...valid,[field]:''}).success,false))
test('coming soon still requires event concept details',()=>assert.equal(eventSchema.safeParse({...concept,name:'',summary:'',description:''}).success,false))
test('coming soon rejects invalid optional date',()=>assert.equal(eventSchema.safeParse({...concept,startsAt:'not-a-date'}).success,false))

test('event requires a domain',()=>assert.equal(eventSchema.safeParse({...valid,domainId:undefined}).success,false))
test('rejects malformed domain id',()=>assert.equal(eventSchema.safeParse({...valid,domainId:'philosophy'}).success,false))
