import { bodyLimit } from 'hono/body-limit'
import { HTTPException } from 'hono/http-exception'

export const limitBody = bodyLimit({
  maxSize: 64 * 1024,
  onError: () => {
    throw new HTTPException(413, { message: 'Request body too large' })
  },
})
