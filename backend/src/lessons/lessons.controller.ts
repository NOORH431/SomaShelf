import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../users/admin.guard';
import { AuthGuard } from '../users/auth.guard';
import { LessonsService, type LessonInput } from './lessons.service';

@UseGuards(AuthGuard)
@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  findAll(@Query('topic') topic?: string, @Query('page') page?: string) {
    return this.lessonsService.findAll(topic, page);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() body: LessonInput) {
    return this.lessonsService.create(body);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: LessonInput) {
    return this.lessonsService.update(id, body);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.lessonsService.remove(id);
  }
}