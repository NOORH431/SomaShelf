import { AdminGuard } from '../users/admin.guard';
import { LessonsService } from './lessons.service';

const contextFor = (role: string) =>
  ({ switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }) }) as any;

const lessonId = '6b34d4c1088f39ca3f53cf53';

function makeService() {
  const lessons = { findById: jest.fn().mockResolvedValue({ _id: lessonId }) };
  const completions = { updateOne: jest.fn().mockResolvedValue({}) };
  const service = new LessonsService(lessons as any, completions as any);
  return { service, completions };
}

describe('SomaShelf rules', () => {
  it('stops a learner from using admin actions', () => {
    expect(() => new AdminGuard().canActivate(contextFor('learner'))).toThrow('Admins only');
  });

  it('refuses an empty answer', async () => {
    const { service, completions } = makeService();
    await expect(service.complete('user1', lessonId, '  ')).rejects.toThrow('Write your task answer first');
    expect(completions.updateOne).not.toHaveBeenCalled();
  });

  it('saves a completed lesson', async () => {
    const { service } = makeService();
    await expect(service.complete('user1', lessonId, '<h1>Hi</h1>')).resolves.toEqual({ completed: true });
  });
});