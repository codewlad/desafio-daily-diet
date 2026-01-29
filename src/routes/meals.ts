import { FastifyInstance } from 'fastify'
import { knex } from '../database.js'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { checkUserIdExists } from '../middlewares/check-user-id-exists.js'

export async function mealsRoutes(app: FastifyInstance) {
  app.post(
    '/create',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const createMealBodySchema = z.object({
        name: z.string(),
        description: z.string(),
        date: z.string(),
        isOnDiet: z.boolean(),
      })

      const { name, description, date, isOnDiet } = createMealBodySchema.parse(
        request.body,
      )

      const { userId } = request.cookies

      await knex('meals').insert({
        mealId: randomUUID(),
        userId,
        name,
        description,
        date,
        isOnDiet,
      })

      return reply.status(201).send()
    },
  )

  app.get(
    '/:mealId',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const getMealParamsSchema = z.object({
        mealId: z.string().uuid(),
      })

      const { mealId } = getMealParamsSchema.parse(request.params)
      const { userId } = request.cookies

      const meal = await knex('meals').where({ mealId, userId }).first()

      if (!meal) {
        return reply.status(404).send({ error: 'Meal not found' })
      }

      return reply.status(200).send({ meal })
    },
  )

  app.get('/', { preHandler: [checkUserIdExists] }, async (request, reply) => {
    const { userId } = request.cookies

    const meals = await knex('meals').where({ userId }).select()

    return reply.status(200).send({ meals })
  })

  app.put(
    '/:mealId',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const updateMealParamsSchema = z.object({
        mealId: z.string().uuid(),
      })

      const updateMealBodySchema = z.object({
        name: z.string(),
        description: z.string(),
        date: z.string(),
        isOnDiet: z.boolean(),
      })

      const { mealId } = updateMealParamsSchema.parse(request.params)
      const { userId } = request.cookies

      const meal = await knex('meals').where({ mealId, userId }).first()

      if (!meal) {
        return reply.status(404).send({ error: 'Meal not found' })
      }

      const { name, description, date, isOnDiet } = updateMealBodySchema.parse(
        request.body,
      )

      await knex('meals').where({ mealId, userId }).update({
        name,
        description,
        date,
        isOnDiet,
      })

      return reply.status(200).send()
    },
  )

  app.delete(
    '/:mealId',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const deleteMealParamsSchema = z.object({
        mealId: z.string().uuid(),
      })

      const { mealId } = deleteMealParamsSchema.parse(request.params)
      const { userId } = request.cookies

      const meal = await knex('meals').where({ mealId, userId }).first()

      if (!meal) {
        return reply.status(404).send({ error: 'Meal not found' })
      }

      await knex('meals').where({ mealId, userId }).delete()

      return reply.status(200).send()
    },
  )
}
