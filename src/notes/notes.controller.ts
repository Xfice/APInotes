import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('notes')
@ApiBearerAuth()
@ApiCookieAuth('jwt')
@UseGuards(JwtAuthGuard)
@Controller('api/notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateNoteDto) {
    return this.notesService.create(req.user.userId, dto);
  }

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Req() req: any, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.notesService.findAllByUser(req.user.userId, { page: Number(page) || 1, limit: Number(limit) || 10 });
  }

  @Get(':noteId')
  findOne(@Req() req: any, @Param('noteId') noteId: string) {
    return this.notesService.findOneOwned(req.user.userId, noteId);
  }

  @Put(':noteId')
  update(@Req() req: any, @Param('noteId') noteId: string, @Body() dto: UpdateNoteDto) {
    return this.notesService.update(req.user.userId, noteId, dto);
  }

  @Delete(':noteId')
  remove(@Req() req: any, @Param('noteId') noteId: string) {
    return this.notesService.remove(req.user.userId, noteId);
  }
}




