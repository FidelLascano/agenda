
import { Controller, Sse, Param } from '@nestjs/common'
import { map } from 'rxjs/operators'
import { EventsRealtime } from './events.realtime'
@Controller('events')
export class EventsRealtimeController {
  constructor(private rt: EventsRealtime){}
  @Sse('/:id/stream')
  stream(@Param('id') id: string){
    return this.rt.subjectFor(id).pipe(map((msg:any)=> ({ data: msg } as MessageEvent )))
  }
}
