/**
 * Task routes – HTTP handlers for task CRUD; delegate to taskService.
 */

const express = require('express');
const taskService = require('../services/taskService');

const router = express.Router();

/**
 * POST /api/tasks – create a task
 * Body: { title: string, description?: string, status?: "pending"|"completed" }
 */
router.post('/', async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/tasks – list tasks; query ?status=pending|completed
 */
router.get('/', async (req, res, next) => {
  try {
    const tasks = await taskService.getTasks(req.query);
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/tasks/:id – get one task
 */
router.get('/:id', async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    res.json(task);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/tasks/:id – partial update
 * Body: { title?: string, description?: string|null, status?: "pending"|"completed" }
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body);
    res.json(task);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/tasks/:id – delete a task
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await taskService.deleteTask(req.params.id);
    res.json(task);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
