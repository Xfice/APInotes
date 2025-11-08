import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Note, NoteDocument } from './schemas/note.schema';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(@InjectModel(Note.name) private readonly noteModel: Model<NoteDocument>) {}

  create(userId: string, dto: CreateNoteDto) {
    return this.noteModel.create({ ...dto, user: new Types.ObjectId(userId) });
  }

  async findAllByUser(userId: string, options?: { page?: number; limit?: number }) {
    const page = Math.max(1, options?.page ?? 1);
    const limit = Math.min(100, Math.max(1, options?.limit ?? 10));
    const query: FilterQuery<Note> = { user: new Types.ObjectId(userId) };
    const [items, total] = await Promise.all([
      this.noteModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.noteModel.countDocuments(query).exec(),
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findOneOwned(userId: string, noteId: string) {
    const note = await this.noteModel.findById(noteId).exec();
    if (!note) throw new NotFoundException('Note not found');
    this.ensureOwnership(userId, note);
    return note;
  }

  async update(userId: string, noteId: string, dto: UpdateNoteDto) {
    const note = await this.noteModel.findById(noteId).exec();
    if (!note) throw new NotFoundException('Note not found');
    this.ensureOwnership(userId, note);
    Object.assign(note, dto);
    return note.save();
  }

  async remove(userId: string, noteId: string) {
    const note = await this.noteModel.findById(noteId).exec();
    if (!note) throw new NotFoundException('Note not found');
    this.ensureOwnership(userId, note);
    await note.deleteOne();
    return { deleted: true };
  }

  private ensureOwnership(userId: string, note: NoteDocument) {
    if (note.user.toString() !== userId) {
      throw new ForbiddenException('You do not have access to this note');
    }
  }
}




