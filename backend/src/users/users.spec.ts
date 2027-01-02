import { hash } from 'bcryptjs';
import { UsersService } from './users.service';

describe('UsersService', () => {
  it('registers a learner without returning the password', async () => {
    const users = {
      create: jest.fn().mockResolvedValue({ id: '1', name: 'Amina', email: 'amina@example.com', role: 'learner' }),
    };
    const service = new UsersService(users as any, {} as any);
    const result = await service.register('Amina', 'amina@example.com', 'DemoPass123');
    expect(result).toEqual({ id: '1', name: 'Amina', email: 'amina@example.com', role: 'learner' });
  });

  it('refuses a duplicate email', async () => {
    const users = { create: jest.fn().mockRejectedValue({ code: 11000 }) };
    const service = new UsersService(users as any, {} as any);
    await expect(service.register('Amina', 'amina@example.com', 'DemoPass123')).rejects.toThrow(
      'This email is already registered',
    );
  });

  it('refuses a wrong password', async () => {
    const passwordHash = await hash('DemoPass123', 10);
    const users = { findOne: jest.fn().mockResolvedValue({ passwordHash }) };
    const service = new UsersService(users as any, {} as any);
    await expect(service.login('amina@example.com', 'WrongPass123')).rejects.toThrow(
      'Wrong email or password',
    );
  });
});