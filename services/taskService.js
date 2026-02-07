/**
 * Task service – business logic and validation for tasks.
 */

const taskRepository = require('../repositories/taskRepository');
const { AppError } = require('../lib/errors');

/** @typedef {'PENDING' | 'COMPLETED'} TaskStatusEnum */

const VALID_STATUSES = ['PENDING', 'COMPLETED'];

/**
 * Normalize status string to enum value.
 * @param {string} [status]
 * @returns {TaskStatusEnum|null} Normalized status or null if invalid/empty
 */
function normalizeStatus(status) {
  if (!status || typeof status !== 'string') return null;
  const upper = status.trim().toUpperCase();
  return VALID_STATUSES.includes(upper) ? upper : null;
}

/**
 * Parse and validate id from route param.
 * @param {string|undefined} idParam
 * @returns {number}
 * @throws {AppError} 400 if invalid
 */
function parseId(idParam) {
  const id = parseInt(idParam, 10);
  if (Number.isNaN(id) || id < 1) {
    throw new AppError('Invalid task id', 400, 'INVALID_ID');
  }
  return id;
}

/**
 * Validate create payload: title required, description optional, status optional.
 * @param {unknown} body
 * @returns {{ title: string, description?: string|null, status?: TaskStatusEnum }}
 * @throws {AppError} 400 on validation failure
 */
function validateCreateBody(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be a JSON object', 400, 'VALIDATION_ERROR');
  }
  const title = body.title;
  if (title === undefined || title === null) {
    throw new AppError('title is required', 400, 'VALIDATION_ERROR');
  }
  if (typeof title !== 'string') {
    throw new AppError('title must be a string', 400, 'VALIDATION_ERROR');
  }
  const trimmedTitle = title.trim();
  if (trimmedTitle.length === 0) {
    throw new AppError('title cannot be empty', 400, 'VALIDATION_ERROR');
  }
  const description = body.description;
  if (description !== undefined && description !== null && typeof description !== 'string') {
    throw new AppError('description must be a string', 400, 'VALIDATION_ERROR');
  }
  const status = normalizeStatus(body.status);
  if (body.status !== undefined && body.status !== null && status === null) {
    throw new AppError('status must be "pending" or "completed"', 400, 'VALIDATION_ERROR');
  }
  return {
    title: trimmedTitle,
    ...(description !== undefined && { description: description === '' ? null : description }),
    ...(status && { status }),
  };
}

/**
 * Validate update payload: at least one of title, description, status; types as in create.
 * @param {unknown} body
 * @returns {{ title?: string, description?: string|null, status?: TaskStatusEnum }}
 * @throws {AppError} 400 on validation failure
 */
function validateUpdateBody(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be a JSON object', 400, 'VALIDATION_ERROR');
  }
  const updates = {};
  if (body.title !== undefined) {
    if (typeof body.title !== 'string') {
      throw new AppError('title must be a string', 400, 'VALIDATION_ERROR');
    }
    const trimmed = body.title.trim();
    if (trimmed.length === 0) {
      throw new AppError('title cannot be empty', 400, 'VALIDATION_ERROR');
    }
    updates.title = trimmed;
  }
  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== 'string') {
      throw new AppError('description must be a string or null', 400, 'VALIDATION_ERROR');
    }
    updates.description = body.description === '' ? null : body.description;
  }
  if (body.status !== undefined) {
    const status = normalizeStatus(body.status);
    if (status === null) {
      throw new AppError('status must be "pending" or "completed"', 400, 'VALIDATION_ERROR');
    }
    updates.status = status;
  }
  if (Object.keys(updates).length === 0) {
    throw new AppError('At least one of title, description, or status is required', 400, 'VALIDATION_ERROR');
  }
  return updates;
}

/**
 * Create a new task.
 * @param {{ title: string, description?: string|null, status?: string }} body
 * @returns {Promise<import('../repositories/taskRepository').TaskRecord>}
 * @throws {AppError}
 */
async function createTask(body) {
  const data = validateCreateBody(body);
  return taskRepository.create(data);
}

/**
 * List tasks, optionally filtered by status (pending | completed).
 * @param {{ status?: string }} [query] - status: 'pending' or 'completed'
 * @returns {Promise<import('../repositories/taskRepository').TaskRecord[]>}
 */
async function getTasks(query = {}) {
  const status = normalizeStatus(query.status);
  return taskRepository.findAll(status ? { status } : {});
}

/**
 * Get a single task by id.
 * @param {string} idParam - Route param (e.g. req.params.id)
 * @returns {Promise<import('../repositories/taskRepository').TaskRecord>}
 * @throws {AppError} 400 invalid id, 404 not found
 */
async function getTaskById(idParam) {
  const id = parseId(idParam);
  const task = await taskRepository.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404, 'NOT_FOUND');
  }
  return task;
}

/**
 * Update a task by id (partial update).
 * @param {string} idParam
 * @param {unknown} body
 * @returns {Promise<import('../repositories/taskRepository').TaskRecord>}
 * @throws {AppError}
 */
async function updateTask(idParam, body) {
  const id = parseId(idParam);
  const task = await taskRepository.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404, 'NOT_FOUND');
  }
  const updates = validateUpdateBody(body);
  return taskRepository.update(id, updates);
}

/**
 * Delete a task by id.
 * @param {string} idParam
 * @returns {Promise<import('../repositories/taskRepository').TaskRecord>}
 * @throws {AppError} 400 invalid id, 404 not found
 */
async function deleteTask(idParam) {
  const id = parseId(idParam);
  const task = await taskRepository.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404, 'NOT_FOUND');
  }
  return taskRepository.remove(id);
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  normalizeStatus,
};
