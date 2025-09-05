import { formatDateTime } from '../../app/TimeLocaleProvider'
import { useTranslation } from 'react-i18next'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventSchema, EventFormData } from './EventForm.schema'
import { TextField, Button, Stack, FormControlLabel, Checkbox } from '@mui/material'
import dayjs from 'dayjs'

type Props = { defaultValues?: Partial<EventFormData>, onSubmit: (data: EventFormData)=>void, submitLabel?: string }

export default function EventFormRHF({ defaultValues, onSubmit, submitLabel='Guardar' }: Props){
  const form = useForm<EventFormData>({ resolver: zodResolver(eventSchema), defaultValues: {
    title: '', type_id:'', owner_id:'', capacity: 1, start_at: new Date().toISOString(), end_at: dayjs().add(2,'hour').toISOString(), location:'', description:'', notify_all:false, ...defaultValues
  }})

  const { register, handleSubmit, formState: { errors, isSubmitting } } = form
  const { t } = useTranslation()

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2}>
        <TextField label={t('form.title')} {...register('title')} error={!!errors.title} helperText={errors.title?.message} />
        <TextField label={t('form.type')} {...register('type_id')} error={!!errors.type_id} helperText={errors.type_id?.message} />
        <TextField label={t('form.owner')} {...register('owner_id')} error={!!errors.owner_id} helperText={errors.owner_id?.message} />
        <TextField label={t('form.capacity')} type="number" {...register('capacity', { valueAsNumber: true })} error={!!errors.capacity} helperText={errors.capacity?.message} />
        <TextField label={t('form.start')} {...register('start_at')} error={!!errors.start_at} helperText={errors.start_at?.message || formatDateTime(form.getValues('start_at'))} />
        <TextField label={t('form.end')} {...register('end_at')} error={!!errors.end_at} helperText={errors.end_at?.message || formatDateTime(form.getValues('end_at'))} />
        <TextField label={t('form.location')} {...register('location')} error={!!errors.location} helperText={errors.location?.message} />
        <TextField label={t('form.description')} {...register('description')} multiline minRows={3} />
        <FormControlLabel control={<Checkbox {...register('notify_all')} />} label={t('form.notify_all')} />
        <Stack direction="row" justifyContent="flex-end" spacing={2}>
          <Button type="submit" variant="contained" disabled={isSubmitting}>{submitLabel || t('action.save')}</Button>
        </Stack>
      </Stack>
    </form>
  )
}
