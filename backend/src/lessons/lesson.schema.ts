import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Lesson {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, lowercase: true, trim: true })
  topic!: string;

  @Prop({ required: true })
  content!: string;

  @Prop({ required: true })
  task!: string;
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);