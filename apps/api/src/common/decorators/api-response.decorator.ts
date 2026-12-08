import { applyDecorators, type Type } from '@nestjs/common';

import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';

const REQUEST_ID_HEADER = {
  'X-Request-ID': {
    description: 'Unique request identifier',
    schema: {
      type: 'string',
      format: 'uuid',
    },
  },
};

export function ApiSuccessEnvelope(
  model: Type<unknown>,
  statusCode = 200,
  description = 'Request completed successfully',
) {
  return applyDecorators(
    ApiExtraModels(model),

    ApiResponse({
      status: statusCode,
      description,

      headers: REQUEST_ID_HEADER,

      schema: {
        type: 'object',

        required: ['success', 'statusCode', 'data'],

        properties: {
          success: {
            type: 'boolean',
            enum: [true],
            example: true,
          },

          statusCode: {
            type: 'integer',
            example: statusCode,
          },

          data: {
            $ref: getSchemaPath(model),
          },
        },
      },
    }),
  );
}

export function ApiErrorEnvelope(
  statusCode: number,
  code: string,
  message: string,
  description = message,
) {
  return applyDecorators(
    ApiResponse({
      status: statusCode,
      description,

      headers: REQUEST_ID_HEADER,

      schema: {
        type: 'object',

        required: [
          'success',
          'statusCode',
          'code',
          'message',
          'path',
          'timestamp',
        ],

        properties: {
          success: {
            type: 'boolean',
            enum: [false],
            example: false,
          },

          statusCode: {
            type: 'integer',
            example: statusCode,
          },

          code: {
            type: 'string',
            example: code,
          },

          message: {
            type: 'string',
            example: message,
          },

          errors: {
            type: 'array',

            items: {
              type: 'object',

              required: ['message'],

              properties: {
                field: {
                  type: 'string',
                },

                message: {
                  type: 'string',
                },
              },
            },
          },

          requestId: {
            type: 'string',
            format: 'uuid',
          },

          path: {
            type: 'string',
            description: 'Request path without query string',
          },

          timestamp: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
    }),
  );
}
