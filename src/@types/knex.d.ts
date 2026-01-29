// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Knex } from 'knex'

declare module 'knex/types/tables' {
  export interface Tables {
    users: {
      userId: string
      name: string
      login: string
      email: string
      password: string
    }
    meals: {
      mealId: string
      userId: string
      name: string
      description: string
      date: string
      isOnDiet: boolean
    }
  }
}
