
import { IsUUID, IsString, IsOptional, IsBoolean, IsDateString, IsInt, Min, Length } from 'class-validator';

export class CreateEventDto {
  @IsString() @Length(3, 200) title: string;
  @IsOptional() @IsString() description?: string;
  @IsDateString() start_at: string;
  @IsDateString() end_at: string;
  @IsOptional() @IsString() @Length(0, 200) location?: string;
  @IsUUID() type_id: string;
  @IsOptional() @IsBoolean() notify_all?: boolean;
  @IsOptional() @IsInt() @Min(1) capacity?: number;
}

export class UpdateEventDto {
  @IsOptional() @IsString() @Length(3, 200) title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsDateString() start_at?: string;
  @IsOptional() @IsDateString() end_at?: string;
  @IsOptional() @IsString() @Length(0, 200) location?: string;
  @IsOptional() @IsUUID() type_id?: string;
  @IsOptional() @IsBoolean() notify_all?: boolean;
  @IsOptional() @IsInt() @Min(1) capacity?: number;
}
