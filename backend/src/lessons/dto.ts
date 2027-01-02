import { IsOptional, IsString, Matches } from 'class-validator';

const notBlank = /\S/;

export class CreateLessonDto {
  @IsString() @Matches(notBlank) title!: string;
  @IsString() @Matches(notBlank) topic!: string;
  @IsString() @Matches(notBlank) content!: string;
  @IsString() @Matches(notBlank) task!: string;
}

export class UpdateLessonDto {
  @IsOptional() @IsString() @Matches(notBlank) title?: string;
  @IsOptional() @IsString() @Matches(notBlank) topic?: string;
  @IsOptional() @IsString() @Matches(notBlank) content?: string;
  @IsOptional() @IsString() @Matches(notBlank) task?: string;
}

export class CompleteLessonDto {
  @IsString() @Matches(notBlank, { message: 'Write your task answer first' }) answer!: string;
}