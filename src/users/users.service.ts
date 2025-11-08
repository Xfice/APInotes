import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  findByGoogleId(googleId: string) {
    return this.userModel.findOne({ googleId }).exec();
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email }).exec();
  }

  async findOrCreate(data: { googleId: string; email: string; name?: string; picture?: string }) {
    let user = await this.findByGoogleId(data.googleId);
    if (!user) {
      user = new this.userModel(data);
      await user.save();
    }
    return user;
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }
}




