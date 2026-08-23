import { NestFactory } from "@nestjs/core"
import { ValidationPipe } from "@nestjs/common"
import { AppModule } from "./app.module"
import { auth } from "./auth/auth"
import { setupSwagger } from "./swagger"

function isTrustedOrigin(origin: string, patterns: string[]) {
  return patterns.some((pattern) => {
    const regex = new RegExp(
      `^${pattern
        .split("*")
        .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join(".*")}$`
    )
    return regex.test(origin)
  })
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false })

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  const trustedOrigins = Array.isArray(auth.options.trustedOrigins)
    ? auth.options.trustedOrigins
    : []
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || isTrustedOrigin(origin, trustedOrigins)) {
        callback(null, true)
      } else {
        callback(new Error("Not allowed by CORS"))
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })

  setupSwagger(app)

  app.enableShutdownHooks()
  await app.listen(process.env.PORT ?? 8000)
  console.log(
    `Server is running on http://localhost:${process.env.PORT ?? 8000}`
  )
}
bootstrap()
