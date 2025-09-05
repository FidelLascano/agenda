
import { Injectable } from '@nestjs/common'
import { Subject } from 'rxjs'
type Counters = { HOLD:number; REGISTERED:number; WAITLIST:number; CANCELLED:number; EXPIRED:number }
type EventMsg = { type: 'counters', payload: Counters }
@Injectable()
export class EventsRealtime {
  private subjects = new Map<string, Subject<EventMsg>>()
  subjectFor(eventId:string){
    if (!this.subjects.has(eventId)) this.subjects.set(eventId, new Subject<EventMsg>())
    return this.subjects.get(eventId)!
  }
  publishCounters(eventId:string, payload: Counters){
    this.subjectFor(eventId).next({ type: 'counters', payload })
  }
}
