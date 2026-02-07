/**
 * Task repository – data access for tasks (Prisma).
 */

const prisma = require('../config/prisma');

/**
 * @typedef {'PENDING' | 'COMPLETED'} TaskStatusEnum
 */

/**
 * @typedef {Object} TaskRecord
 * @property {number} id
 * @property {string} title
 * @property {string|null} description
 * @property {TaskStatusEnum} status
 * @property {Date} createdAt
 */

/**
 * List tasks with optional status filter.
 * @param {{ status?: TaskStatusEnum }} [options]
 * @returns {Promise<TaskRecord[]>}
 */
async function findAll(options = {}) {
  const where = {};
  if (options.status) {
    where.status = options.status;
  }
  return prisma.task.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get a single task by id.
 * @param {number} id
 * @returns {Promise<TaskRecord|null>}
 */
async function findById(id) {
  return prisma.task.findUnique({
    where: { id },
  });
}

/**
 * Create a new task.
 * @param {{ title: string, description?: string|null, status?: TaskStatusEnum }} data
 * @returns {Promise<TaskRecord>}
 */
async function create(data) {
  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      status: data.status ?? 'PENDING',
    },
  });
}

/**
 * Update a task by id.
 * @param {number} id
 * @param {{ title?: string, description?: string|null, status?: TaskStatusEnum }} data
 * @returns {Promise<TaskRecord>}
 */
async function update(id, data) {
  return prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
    },
  });
}

/**
 * Delete a task by id.
 * @param {number} id
 * @returns {Promise<TaskRecord>}
 */
async function remove(id) {
  return prisma.task.delete({
    where: { id },
  });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
