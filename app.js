const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const openApiSpec = require('./config/openapi');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Basic route - home page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Taskmaster Pro</title>
    </head>
    <body>
      <h1>Welcome to Taskmaster Pro</h1>
      <p>Your Node.js + Express app is running.</p>
    </body>
    </html>
  `);
});

// API routes
const indexRouter = require('./routes/index');
const tasksRouter = require('./routes/tasks');
app.use('/api', indexRouter);
app.use('/api/tasks', tasksRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// API docs (Swagger UI) – serve assets and respond to GET /docs
app.use('/docs', swaggerUi.serve);
app.get('/docs', swaggerUi.setup(openApiSpec));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global error handler – consistent JSON shape: { error, code? }
app.use((err, req, res, next) => {
  const statusCode = err.statusCode ?? 500;
  const response = {
    error: err.message || 'Something went wrong',
    ...(err.code && { code: err.code }),
  };
  if (statusCode >= 500) {
    console.error(err.stack);
  }
  res.status(statusCode).json(response);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
