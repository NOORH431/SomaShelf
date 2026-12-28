import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { compare, hash } from 'bcryptjs';
import { User } from './user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private users: Model<User>,
    private jwt: JwtService,
  ) {}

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

  async login(email: string, password: string) {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('Email and password are required');
    }
    const user = await this.users.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, user: { id: user.id, name: user.name, role: user.role } };
  }
}