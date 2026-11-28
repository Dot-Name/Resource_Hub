import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const dateField = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v ? new Date(v) : null))
  .refine((d) => !d || !Number.isNaN(d.getTime()), 'Invalid date');

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(100),
  password: z.string().min(1, 'Password is required').max(200),
});

export const passwordPolicy = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100)
  .regex(/[a-z]/, 'Password needs a lowercase letter')
  .regex(/[A-Z]/, 'Password needs an uppercase letter')
  .regex(/\d/, 'Password needs a number')
  .regex(/[^A-Za-z0-9]/, 'Password needs a special character');

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordPolicy,
});

export const batchSchema = z
  .object({
    name: z.string().trim().min(2, 'Batch name is required').max(150),
    code: z.string().trim().min(2, 'Batch code is required').max(40),
    description: z.string().trim().max(2000).optional().default(''),
    startDate: dateField,
    endDate: dateField,
    status: z.enum(['active', 'inactive']).optional().default('active'),
  })
  .refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

const moduleBase = z.object({
  title: z.string().trim().min(2, 'Module title is required').max(150),
  code: z.string().trim().max(40).optional().default(''),
  description: z.string().trim().max(2000).optional().default(''),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});
export const moduleCreateSchema = moduleBase.extend({ batchId: objectId });
export const moduleUpdateSchema = moduleBase;

export const textResourceSchema = z.object({
  batchId: objectId,
  moduleId: objectId,
  title: z.string().trim().min(2, 'Title is required').max(200),
  description: z.string().trim().max(3000).optional().default(''),
  status: z.enum(['published', 'draft']).optional().default('draft'),
  content: z.string().max(500000).optional().default(''),
});

export const resourceUpdateSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(200),
  description: z.string().trim().max(3000).optional().default(''),
  status: z.enum(['published', 'draft']).optional(),
  content: z.string().max(500000).optional(),
});

export const uploadMetaSchema = z.object({
  batchId: objectId,
  moduleId: objectId,
  title: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().max(3000).optional().default(''),
  status: z.enum(['published', 'draft']).optional().default('draft'),
  type: z.enum(['file', 'dataset']).optional(),
});

export const reorderSchema = z.object({
  parentId: objectId,
  ids: z.array(objectId).min(1),
});

export const statusSchema = z.object({ status: z.string().min(1) });
