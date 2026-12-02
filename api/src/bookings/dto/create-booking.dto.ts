import { IsString, Matches, MinLength } from 'class-validator';
export class CreateBookingDto {
  @IsString() @MinLength(1) spaceId!: string;
  @Matches(/^\\d{4}-\\d{2}-\\d{2}$/) date!: string;
  @Matches(/^([01]\\d|2[0-3]):[0-5]\\d$/) startTime!: string;
  @Matches(/^([01]\\d|2[0-3]):[0-5]\\d$/) endTime!: string;
}
