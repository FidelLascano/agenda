
import { z } from 'zod'

export const eventSchema = z.object({
  title: z.string().min(3, 'Título muy corto'),
  type_id: z.string().min(1, 'Tipo requerido'),
  owner_id: z.string().min(1, 'Docente requerido'),
  capacity: z.coerce.number().int().min(1, 'Capacidad mínima 1'),
  start_at: z.string().datetime(),
  end_at: z.string().datetime().refine((val,ctx)=> new Date(val) > new Date(ctx.parent.start_at), { message: 'Fin debe ser > Inicio' }),
  location: z.string().min(1, 'Ubicación requerida'),
  description: z.string().optional(),
  notify_all: z.boolean().optional(),
})
export type EventFormData = z.infer<typeof eventSchema>
