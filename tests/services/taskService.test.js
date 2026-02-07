/**
 * Unit tests for Task service – create, update status, filter by status, invalid input.
 */

const taskRepository = require('../../repositories/taskRepository');
const { createTask, getTasks, getTaskById, updateTask, deleteTask, normalizeStatus } = require('../../services/taskService');
const { AppError } = require('../../lib/errors');

jest.mock('../../repositories/taskRepository');

describe('Task Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('normalizeStatus', () => {
    it('returns "PENDING" for "pending" (case-insensitive)', () => {
      expect(normalizeStatus('pending')).toBe('PENDING');
      expect(normalizeStatus('PENDING')).toBe('PENDING');
      expect(normalizeStatus('  pending  ')).toBe('PENDING');
    });

    it('returns "COMPLETED" for "completed" (case-insensitive)', () => {
      expect(normalizeStatus('completed')).toBe('COMPLETED');
      expect(normalizeStatus('COMPLETED')).toBe('COMPLETED');
      expect(normalizeStatus('  Completed  ')).toBe('COMPLETED');
    });

    it('returns null for invalid or empty status', () => {
      expect(normalizeStatus('')).toBeNull();
      expect(normalizeStatus('   ')).toBeNull();
      expect(normalizeStatus('invalid')).toBeNull();
      expect(normalizeStatus(123)).toBeNull();
      expect(normalizeStatus(undefined)).toBeNull();
      expect(normalizeStatus(null)).toBeNull();
    });
  });

  describe('createTask', () => {
    it('creates a task with required title and returns the record', async () => {
      const created = { id: 1, title: 'Learn Jest', description: null, status: 'PENDING', createdAt: new Date() };
      taskRepository.create.mockResolvedValue(created);

      const result = await createTask({ title: 'Learn Jest' });

      expect(taskRepository.create).toHaveBeenCalledTimes(1);
      expect(taskRepository.create).toHaveBeenCalledWith({ title: 'Learn Jest' });
      expect(result).toEqual(created);
    });

    it('trims title and passes description and status when provided', async () => {
      const created = { id: 2, title: '  Deploy app  ', description: 'Steps', status: 'COMPLETED', createdAt: new Date() };
      taskRepository.create.mockResolvedValue(created);

      await createTask({ title: '  Deploy app  ', description: 'Steps', status: 'completed' });

      expect(taskRepository.create).toHaveBeenCalledWith({
        title: 'Deploy app',
        description: 'Steps',
        status: 'COMPLETED',
      });
    });

    it('throws AppError when body is missing or not an object', async () => {
      await expect(createTask(null)).rejects.toThrow(AppError);
      await expect(createTask(undefined)).rejects.toThrow(AppError);
      await expect(createTask('string')).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('throws AppError when title is missing', async () => {
      await expect(createTask({})).rejects.toThrow(AppError);
      await expect(createTask({ title: null })).rejects.toThrow(AppError);
      await expect(createTask({ title: undefined })).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('throws AppError when title is empty or whitespace', async () => {
      await expect(createTask({ title: '' })).rejects.toThrow(AppError);
      await expect(createTask({ title: '   ' })).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('throws AppError when title is not a string', async () => {
      await expect(createTask({ title: 123 })).rejects.toThrow(AppError);
      await expect(createTask({ title: {} })).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('throws AppError when description is not a string', async () => {
      await expect(createTask({ title: 'Ok', description: 123 })).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('throws AppError when status is invalid', async () => {
      await expect(createTask({ title: 'Ok', status: 'invalid' })).rejects.toThrow(AppError);
      expect(taskRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getTasks', () => {
    it('returns all tasks when no status filter', async () => {
      const tasks = [
        { id: 1, title: 'A', description: null, status: 'PENDING', createdAt: new Date() },
        { id: 2, title: 'B', description: null, status: 'COMPLETED', createdAt: new Date() },
      ];
      taskRepository.findAll.mockResolvedValue(tasks);

      const result = await getTasks({});

      expect(taskRepository.findAll).toHaveBeenCalledWith({});
      expect(result).toEqual(tasks);
    });

    it('filters by status when query.status is valid', async () => {
      const pending = [{ id: 1, title: 'A', description: null, status: 'PENDING', createdAt: new Date() }];
      taskRepository.findAll.mockResolvedValue(pending);

      const result = await getTasks({ status: 'pending' });

      expect(taskRepository.findAll).toHaveBeenCalledWith({ status: 'PENDING' });
      expect(result).toEqual(pending);
    });

    it('passes normalized status for "completed"', async () => {
      taskRepository.findAll.mockResolvedValue([]);
      await getTasks({ status: 'completed' });
      expect(taskRepository.findAll).toHaveBeenCalledWith({ status: 'COMPLETED' });
    });

    it('ignores invalid status and returns all tasks', async () => {
      const all = [{ id: 1, title: 'A', description: null, status: 'PENDING', createdAt: new Date() }];
      taskRepository.findAll.mockResolvedValue(all);
      const result = await getTasks({ status: 'invalid' });
      expect(taskRepository.findAll).toHaveBeenCalledWith({});
      expect(result).toEqual(all);
    });
  });

  describe('getTaskById', () => {
    it('returns task when id is valid and exists', async () => {
      const task = { id: 1, title: 'Find me', description: null, status: 'PENDING', createdAt: new Date() };
      taskRepository.findById.mockResolvedValue(task);

      const result = await getTaskById('1');

      expect(taskRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(task);
    });

    it('throws AppError 400 for invalid id', async () => {
      await expect(getTaskById('abc')).rejects.toMatchObject({
        name: 'AppError',
        statusCode: 400,
        code: 'INVALID_ID',
      });
      await expect(getTaskById('0')).rejects.toThrow(AppError);
      await expect(getTaskById('-1')).rejects.toThrow(AppError);
      await expect(getTaskById(undefined)).rejects.toThrow(AppError);
      expect(taskRepository.findById).not.toHaveBeenCalled();
    });

    it('throws AppError 404 when task not found', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(getTaskById('999')).rejects.toMatchObject({
        name: 'AppError',
        statusCode: 404,
        code: 'NOT_FOUND',
      });
      expect(taskRepository.findById).toHaveBeenCalledWith(999);
    });
  });

  describe('updateTask', () => {
    it('updates status only and returns updated task', async () => {
      const updated = { id: 1, title: 'Task', description: null, status: 'COMPLETED', createdAt: new Date() };
      taskRepository.findById.mockResolvedValue({ id: 1, title: 'Task', description: null, status: 'PENDING', createdAt: new Date() });
      taskRepository.update.mockResolvedValue(updated);

      const result = await updateTask('1', { status: 'completed' });

      expect(taskRepository.update).toHaveBeenCalledWith(1, { status: 'COMPLETED' });
      expect(result).toEqual(updated);
    });

    it('updates title and description when provided', async () => {
      const updated = { id: 1, title: 'New title', description: 'New desc', status: 'PENDING', createdAt: new Date() };
      taskRepository.findById.mockResolvedValue({ id: 1, title: 'Old', description: null, status: 'PENDING', createdAt: new Date() });
      taskRepository.update.mockResolvedValue(updated);

      await updateTask('1', { title: '  New title  ', description: 'New desc' });

      expect(taskRepository.update).toHaveBeenCalledWith(1, { title: 'New title', description: 'New desc' });
    });

    it('throws AppError when body is empty or has no allowed fields', async () => {
      taskRepository.findById.mockResolvedValue({ id: 1, title: 'A', description: null, status: 'PENDING', createdAt: new Date() });

      await expect(updateTask('1', {})).rejects.toThrow(AppError);
      await expect(updateTask('1', { other: 'value' })).rejects.toThrow(AppError);
      expect(taskRepository.update).not.toHaveBeenCalled();
    });

    it('throws AppError when status is invalid', async () => {
      taskRepository.findById.mockResolvedValue({ id: 1, title: 'A', description: null, status: 'PENDING', createdAt: new Date() });

      await expect(updateTask('1', { status: 'invalid' })).rejects.toThrow(AppError);
      expect(taskRepository.update).not.toHaveBeenCalled();
    });

    it('throws AppError 404 when task not found', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(updateTask('999', { status: 'completed' })).rejects.toMatchObject({
        statusCode: 404,
        code: 'NOT_FOUND',
      });
      expect(taskRepository.update).not.toHaveBeenCalled();
    });

    it('throws AppError 400 for invalid id', async () => {
      await expect(updateTask('x', { status: 'completed' })).rejects.toMatchObject({ statusCode: 400 });
      expect(taskRepository.findById).not.toHaveBeenCalled();
    });
  });

  describe('deleteTask', () => {
    it('deletes task and returns removed record', async () => {
      const removed = { id: 1, title: 'Gone', description: null, status: 'PENDING', createdAt: new Date() };
      taskRepository.findById.mockResolvedValue(removed);
      taskRepository.remove.mockResolvedValue(removed);

      const result = await deleteTask('1');

      expect(taskRepository.findById).toHaveBeenCalledWith(1);
      expect(taskRepository.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual(removed);
    });

    it('throws AppError 400 for invalid id', async () => {
      await expect(deleteTask('nope')).rejects.toMatchObject({ statusCode: 400, code: 'INVALID_ID' });
      expect(taskRepository.remove).not.toHaveBeenCalled();
    });

    it('throws AppError 404 when task not found', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(deleteTask('999')).rejects.toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });
      expect(taskRepository.remove).not.toHaveBeenCalled();
    });
  });
});
