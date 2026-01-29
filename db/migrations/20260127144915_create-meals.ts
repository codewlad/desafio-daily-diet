import type { Knex } from 'knex'
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('meals', (table) => {
    table.uuid('mealId').primary()
    table.uuid('userId').references('userId').inTable('users').notNullable()
    table.text('name').notNullable()
    table.text('description').notNullable()
    table.text('date').notNullable()
    table.boolean('isOnDiet').notNullable()
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('meals')
}
