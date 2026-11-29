import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import { DATE_REGEX } from './month-query.dto';

export class DateQueryDto {
  @ApiProperty({
    example: '2026-12-10',
    description: 'Data no formato YYYY-MM-DD',
  })
  @Matches(DATE_REGEX, { message: 'Data deve estar no formato YYYY-MM-DD' })
  date!: string;
}
