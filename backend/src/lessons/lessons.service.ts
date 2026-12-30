import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Completion } from './completion.schema';
import { Lesson } from './lesson.schema';

export type LessonInput = { title?: string; topic?: string; content?: string; task?: string };

@Injectable()
export class LessonsService {
  constructor(
    @InjectModel(Lesson.name) private lessons: Model<Lesson>,
    @InjectModel(Completion.name) private completions: Model<Completion>,
  ) {}

  async complete(userId: string, lessonId: string, answer?: string) {
    await this.findOne(lessonId);
    if (typeof answer !== 'string' || !answer.trim()) {
      throw new BadRequestException('Write your task answer first');
    }
    await this.completions.updateOne({ userId, lessonId }, { $set: { answer } }, { upsert: true });
    return { completed: true };
  }

  myProgress(userId: string) {
    return this.completions.find({ userId });
  }

  findAll(topic?: string, page?: string) {
    const filter = typeof topic === 'string' ? { topic: topic.toLowerCase() } : {};
    const pageNumber = Math.max(Math.floor(Number(page)) || 1, 1);
    return this.lessons.find(filter).sort({ createdAt: 1 }).skip((pageNumber - 1) * 10).limit(10);
  }

  async findOne(id: string) {
    const lesson = isValidObjectId(id) ? await this.lessons.findById(id) : null;
    if (!lesson) throw new NotFoundException('Lesson not found');
    return lesson;
  }

  create(input: LessonInput) {
    const { title, topic, content, task } = input;
    if ([title, topic, content, task].some((v) => typeof v !== 'string' || !v.trim())) {
      throw new BadRequestException('Title, topic, content and task are required');
    }
    return this.lessons.create({ title, topic, content, task });
  }

  async update(id: string, input: LessonInput) {
    const lesson = await this.findOne(id);
    for (const key of ['title', 'topic', 'content', 'task'] as const) {
      const value = input[key];
      if (typeof value === 'string') lesson[key] = value;
    }
    return lesson.save();
  }

  async remove(id: string) {
    const lesson = await this.findOne(id);
    await lesson.deleteOne();
    return { deleted: true };
  }
}