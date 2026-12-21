import assert from 'node:assert/strict'
import test from 'node:test'
import { eventSchema } from '../lib/event-validation.ts'
const valid = { name:'A curious night',summary:'Explore one big question.',description:'An open conversation about an unexpected idea.',coverAlt:'People talking',eventType:'Pub talk',amenities:['Parking'],capacity:30,price:250.50,startsAt:'2027-01-01T18:00:00+05:30',endsAt:'2027-01-01T20:00:00+05:30',venue:'A local bar',address:'Bengaluru, India',mapsUrl:'',bookingUrl:'https://example.com/tickets',speaker:'',speakerBio:'',inclusions:'',bookingTerms:'',ageRestriction:'',status:'PUBLISHED',soldOut:false }
test('published external event validates',()=>assert.equal(eventSchema.safeParse(valid).success,true))
test('draft can omit booking URL',()=>assert.equal(eventSchema.safeParse({...valid,status:'DRAFT',bookingUrl:''}).success,true))
for(const [name,change] of Object.entries({ 'missing published booking link':{bookingUrl:''},'unsafe booking protocol':{bookingUrl:'javascript:alert(1)'},'inverted dates':{endsAt:'2026-01-01T20:00:00+05:30'},'negative capacity':{capacity:-1},'fractional seats':{capacity:1.5},'negative price':{price:-1},'fractional paise':{price:1.001},'unknown amenity':{amenities:['Made up']},'invalid status':{status:'HIDDEN'}})) test(name,()=>assert.equal(eventSchema.safeParse({...valid,...change}).success,false))
test('multiple named booking platforms validate',()=>assert.equal(eventSchema.safeParse({...valid,bookingUrl:'',bookingLinks:[{label:'Book on platform one',url:'https://example.com/one'},{label:'Book on platform two',url:'https://example.org/two'}]}).success,true))
test('reject unsafe additional booking link',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:[{label:'Unsafe',url:'javascript:alert(1)'}]}).success,false))
test('reject unnamed booking button',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:[{label:'',url:'https://example.com'}]}).success,false))
test('reject more than ten booking platforms',()=>assert.equal(eventSchema.safeParse({...valid,bookingLinks:Array.from({length:11},()=>({label:'Book',url:'https://example.com'}))}).success,false))
