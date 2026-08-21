import { Module } from "@nestjs/common"
import { AppController } from "./app.controller"
import { AppService } from "./app.service"
import { ConfigModule } from "@nestjs/config"
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from "@thallesp/nestjs-better-auth"
import { auth } from "./auth/auth"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env.local",
    }),
    PrismaModule,
    AuthModule.forRoot({ auth, disableTrustedOriginsCors: true }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
