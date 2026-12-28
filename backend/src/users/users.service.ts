import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { hash } from 'bcryptjs';
import { User } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  async register(name: string, email: string, password: string) {
    if (!name || !email || !password || password.length < 8) {
      throw new BadRequestException('Name, email and a password of 8+ characters are required');
    }
    const passwordHash = await hash(password, 10);
    try {
      const user = await this.users.create({ name, email, passwordHash });
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('This email is already registered');
      }
      throw error;
    }
  }
}