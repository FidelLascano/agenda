
import { IsEmail, IsEnum, IsOptional, IsString, Length, IsBoolean } from 'class-validator'

export type Role = 'ADMIN' | 'DOCENTE' | 'ESTUDIANTE'

export class CreateUserDto {
  @IsString() @Length(2, 120) name: string
  @IsEmail() email: string
  @IsEnum(['ADMIN','DOCENTE','ESTUDIANTE'] as any) role: Role
  @IsString() @Length(8, 120) password: string

  @IsOptional() @IsBoolean() allow_email?: boolean
  @IsOptional() @IsBoolean() allow_telegram?: boolean
  @IsOptional() @IsBoolean() allow_whatsapp?: boolean
  @IsOptional() @IsBoolean() allow_discord?: boolean

  @IsOptional() @IsString() telegram_id?: string
  @IsOptional() @IsString() whatsapp_number?: string
  @IsOptional() @IsString() discord_webhook_url?: string
}

export class UpdateUserDto {
  @IsOptional() @IsString() @Length(2, 120) name?: string
  @IsOptional() @IsEmail() email?: string
  @IsOptional() @IsEnum(['ADMIN','DOCENTE','ESTUDIANTE'] as any) role?: Role
  @IsOptional() @IsString() @Length(8, 120) password?: string

  @IsOptional() @IsBoolean() allow_email?: boolean
  @IsOptional() @IsBoolean() allow_telegram?: boolean
  @IsOptional() @IsBoolean() allow_whatsapp?: boolean
  @IsOptional() @IsBoolean() allow_discord?: boolean

  @IsOptional() @IsString() telegram_id?: string
  @IsOptional() @IsString() whatsapp_number?: string
  @IsOptional() @IsString() discord_webhook_url?: string
}
