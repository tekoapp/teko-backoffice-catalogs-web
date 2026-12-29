// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import type { TFunction } from '@konnectere/ui';
import { resourceClient } from '../_kit/client';
import { withOverrides, type ResourceDescriptor } from '../_kit/descriptor';
import { buildFormSchema } from '../_kit/values';
import { overrides } from './categories.overrides';
import type { CategoryDto } from './types';

/** Categories: descriptor derivado del OpenAPI (upstream /api/catalogs/v1/categories). */
export const categoriesDescriptor: ResourceDescriptor = {
  id: 'categories',
  module: 'teko',
  apiPath: '/categories',
  routePath: '/catalogs/categories',
  idField: 'id',
  idType: 'slug',
  titleField: 'name',
  permissions: {
    read: 'teko:categories.read',
    create: 'teko:categories.create',
    update: 'teko:categories.update',
    delete: 'teko:categories.delete',
  },
  operations: {
    list: true,
    get: true,
    create: true,
    update: 'PATCH',
    delete: true,
  },
  list: {
    pagination: {
      style: 'page',
      pageParam: 'page',
      sizeParam: 'size',
      base: 1,
      pageSize: 20,
    },
    filters: [],
    itemsKey: 'data',
    totalKey: 'total',
  },
  entity: [
    {
      name: 'id',
      required: true,
      type: 'integer',
    },
    {
      name: 'referenceId',
      required: true,
      type: 'string',
      format: 'uuid',
    },
    {
      name: 'name',
      required: true,
      type: 'string',
    },
    {
      name: 'slug',
      required: true,
      type: 'string',
    },
    {
      name: 'description',
      required: true,
      nullable: true,
      type: 'string',
    },
    {
      name: 'icon',
      required: true,
      nullable: true,
      type: 'string',
    },
    {
      name: 'color',
      required: true,
      nullable: true,
      type: 'string',
    },
    {
      name: 'sortOrder',
      required: true,
      type: 'integer',
    },
    {
      name: 'status',
      required: true,
      type: 'string',
      enum: ['ACTIVE', 'INACTIVE', 'PENDING'],
    },
    {
      name: 'isVisible',
      required: true,
      type: 'boolean',
    },
    {
      name: 'requiresVerification',
      required: true,
      type: 'boolean',
    },
    {
      name: 'maxBudgetOptionsPerRequest',
      required: true,
      type: 'integer',
    },
    {
      name: 'parentCategoryId',
      required: true,
      nullable: true,
      type: 'integer',
    },
    {
      name: 'lastChangedAt',
      required: true,
      nullable: true,
      type: 'string',
      format: 'date-time',
    },
  ],
  columns: ['name', 'id', 'referenceId', 'slug', 'description', 'icon'],
  createFields: [
    {
      name: 'name',
      required: true,
      type: 'string',
      maxLength: 100,
    },
    {
      name: 'slug',
      type: 'string',
      maxLength: 150,
      help: true,
    },
    {
      name: 'description',
      type: 'string',
    },
    {
      name: 'icon',
      type: 'string',
    },
    {
      name: 'color',
      type: 'string',
    },
    {
      name: 'sortOrder',
      type: 'integer',
      minimum: 0,
    },
    {
      name: 'status',
      type: 'string',
      enum: ['ACTIVE', 'INACTIVE', 'PENDING'],
    },
    {
      name: 'isVisible',
      type: 'boolean',
    },
    {
      name: 'requiresVerification',
      type: 'boolean',
    },
    {
      name: 'maxBudgetOptionsPerRequest',
      type: 'integer',
      minimum: 1,
    },
    {
      name: 'parentCategoryId',
      type: 'integer',
      help: true,
    },
  ],
  updateFields: [
    {
      name: 'name',
      type: 'string',
      maxLength: 100,
    },
    {
      name: 'slug',
      type: 'string',
      maxLength: 150,
      help: true,
    },
    {
      name: 'description',
      type: 'string',
    },
    {
      name: 'icon',
      type: 'string',
    },
    {
      name: 'color',
      type: 'string',
    },
    {
      name: 'sortOrder',
      type: 'integer',
      minimum: 0,
    },
    {
      name: 'status',
      type: 'string',
      enum: ['ACTIVE', 'INACTIVE', 'PENDING'],
    },
    {
      name: 'isVisible',
      type: 'boolean',
    },
    {
      name: 'requiresVerification',
      type: 'boolean',
    },
    {
      name: 'maxBudgetOptionsPerRequest',
      type: 'integer',
      minimum: 1,
    },
    {
      name: 'parentCategoryId',
      type: 'integer',
      help: true,
    },
  ],
};

export const categoriesResource = withOverrides<CategoryDto>(categoriesDescriptor, overrides);
export const categoriesClient = resourceClient<CategoryDto>(categoriesResource);

/** Schemas zod del formulario (alta y edición) derivados del OpenAPI. */
export const createCategoryDtoSchema = (t: TFunction) =>
  buildFormSchema(categoriesResource.createFields, t);
export const updateCategoryDtoSchema = (t: TFunction) =>
  buildFormSchema(categoriesResource.updateFields, t);
