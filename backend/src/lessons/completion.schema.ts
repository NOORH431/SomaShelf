import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Completion {
  @Prop({ required: true })
  userId!: string;

  @Prop({ required: true })
  lessonId!: string;

  @Prop({ required: true, trim: true })
  answer!: string;
}

export const CompletionSchema = SchemaFactory.createForClass(Completion);
CompletionSchema.index({ userId: 1, lessonId: 1 }, { unique: true });