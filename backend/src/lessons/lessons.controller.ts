import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../users/admin.guard';
import { AuthGuard } from '../users/auth.guard';
import { CompleteLessonDto, CreateLessonDto, UpdateLessonDto } from './dto';
import { LessonsService } from './lessons.service';

@UseGuards(AuthGuard)
@Controller('lessons')
export class LessonsController {
  constructor(private lessonsService: LessonsService) {}

  @Get()
  findAll(@Query('topic') topic?: string, @Query('page') page?: string) {
    return this.lessonsService.findAll(topic, page);
  }

  @Get('my/progress')
  myProgress(@Req() request: { user: { sub: string } }) {
    return this.lessonsService.myProgress(request.user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  @Post(':id/complete')
  complete(
    @Param('id') id: string,
    @Body() body: CompleteLessonDto,
    @Req() request: { user: { sub: string } },
  ) {
    return this.lessonsService.complete(request.user.sub, id, body.answer);
  }

  @UseGuards(AdminGuard)
  @Post()
  create(@Body() body: CreateLessonDto) {
    return this.lessonsService.create(body);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateLessonDto) {
    return this.lessonsService.update(id, body);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.lessonsService.remove(id);
  }
}