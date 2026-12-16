import session, { MemoryStore, Store } from 'express-session'
import express, { Router } from 'express'
import { randomUUID } from 'crypto'
import { createRedisClient } from '../data/redisClient'
import config from '../config'
import logger from '../../logger'

export default function setUpWebSession(): Router {
  let store: Promise<Store>
  if (config.redis.enabled) {
    const client = createRedisClient()
    client.connect().catch((err: Error) => logger.error(`Error connecting to Redis`, err))
    store = import('connect-redis').then(({ RedisStore }) => new RedisStore({ client }))
  } else {
    store = Promise.resolve(new MemoryStore())
  }

  const router = express.Router()
  router.use((req, res, next) => {
    store
      .then(resolvedStore =>
        session({
          store: resolvedStore,
          name: 'hmpps-manage-offences.session',
          cookie: { secure: config.https, sameSite: 'lax', maxAge: config.session.expiryMinutes * 60 * 1000 },
          secret: config.session.secret,
          resave: false, // redis implements touch so shouldn't need this
          saveUninitialized: false,
          rolling: true,
        }),
      )
      .then(handler => handler(req, res, next))
      .catch(next)
  })

  router.use((req, res, next) => {
    const headerName = 'X-Request-Id'
    const oldValue = req.get(headerName)
    const id = oldValue === undefined ? randomUUID() : oldValue

    res.set(headerName, id)
    req.id = id

    next()
  })

  return router
}
