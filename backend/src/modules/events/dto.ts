
export interface CreateEventDto {
  title: string;
  description?: string;
  typeId?: string;
  location?: string;
  isAllDay?: boolean;
  startsAt: string; // ISO
  endsAt: string;   // ISO
  capacity?: number;
}
