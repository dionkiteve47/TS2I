import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateSubmissionDto {
  @IsIn(['contact', 'quote'])
  kind!: string;

  /** Free-form form fields (name, company, email, phone, need, message, ...). */
  @IsObject()
  data!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  locale?: string;
}

export class UpdateSubmissionDto {
  @IsIn(['NEW', 'READ', 'ARCHIVED'])
  status!: string;
}
