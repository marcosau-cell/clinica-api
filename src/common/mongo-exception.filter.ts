import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Error as MongoError } from 'mongoose';

// Erros de validação do MongoDB/Mongoose devem retornar 400, não 500.
@Catch(MongoError.ValidationError, MongoError.CastError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    response.status(400).json({
      statusCode: 400,
      message: exception.message,
      error: 'Bad Request',
    });
  }
}
