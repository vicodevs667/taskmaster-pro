/**
 * Shared Prisma client instance. Use this instead of creating new PrismaClient().
 * @type {import('@prisma/client').PrismaClient}
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
