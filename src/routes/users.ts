import { FastifyInstance } from 'fastify'
import { knex } from '../database.js'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { checkUserIdExists } from '../middlewares/check-user-id-exists.js'
import { getBestDietSequence } from '../domain/services/meals/getBestDietSequence.js'

export async function usersRoutes(app: FastifyInstance) {
  app.post('/create', async (request, reply) => {
    const createUserBodySchema = z.object({
      name: z.string(),
      login: z.string().min(3),
      email: z.string().email(),
      password: z.string().min(6),
    })

    const { name, login, email, password } = createUserBodySchema.parse(
      request.body,
    )

    await knex('users').insert({
      userId: randomUUID(),
      name,
      login,
      email,
      password,
    })

    return reply.status(201).send()
  })

  app.post('/login', async (request, reply) => {
    const loginBodySchema = z.object({
      login: z.string().min(3),
      password: z.string().min(6),
    })

    const { login, password } = loginBodySchema.parse(request.body)

    const user = await knex('users').where({ login, password }).first()

    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    reply.cookie('userId', user.userId, {
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return reply.status(200).send({ message: 'Login successful' })
  })

  app.get('/', async (request, reply) => {
    const users = await knex('users').select('*')

    return reply.status(200).send({ users })
  })

  app.get(
    '/profile/:id',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const userId = request.cookies.userId

      const user = await knex('users').where({ userId }).first()

      if (!user) {
        return reply.status(404).send({ error: 'User not found' })
      }

      return reply.status(200).send({ user })
    },
  )

  app.get(
    '/metrics/:id',
    { preHandler: [checkUserIdExists] },
    async (request, reply) => {
      const userId = request.cookies.userId

      const meals = await knex('meals').where({ userId }).select()

      const totalMeals = meals.length
      const mealsOnDiet = meals.filter((meal) => meal.isOnDiet).length
      const mealsOffDiet = totalMeals - mealsOnDiet
      const bestDietSequence = getBestDietSequence(meals)
      return reply.status(200).send({
        totalMeals,
        mealsOnDiet,
        mealsOffDiet,
        bestDietSequence,
      })
    },
  )
}
