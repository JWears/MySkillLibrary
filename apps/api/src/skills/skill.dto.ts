import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString
} from 'class-validator';

const categories = [
  'localization', 'testing', 'security', 'architecture', 'performance',
  'code-quality', 'devops', 'documentation', 'debugging', 'refactoring', 'custom'
] as const;
const reviewStatuses = ['draft', 'pending', 'approved', 'rejected'] as const;

export class CreateSkillDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(categories)
  category?: typeof categories[number];

  @IsOptional()
  @IsString()
  version?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsIn(reviewStatuses)
  reviewStatus?: typeof reviewStatuses[number];
}

export class UpdateSkillDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  content?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(categories)
  category?: typeof categories[number];

  @IsOptional()
  @IsString()
  version?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsIn(reviewStatuses)
  reviewStatus?: typeof reviewStatuses[number];
}
