import { Body, Controller, Delete, Get, HttpCode, Ip, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { MessagesService } from './messages.service.js';
import {
  createMessageSchema,
  listMessagesSchema,
  updateMessageSchema,
  type CreateMessage,
  type UpdateMessage,
} from './messages.schemas.js';

const id = z.string().min(1).max(64);

@Controller()
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Public()
  @Post('messages')
  @HttpCode(202)
  @Throttle({ default: { limit: 5, ttl: 600_000 } })
  create(@Body({ schema: createMessageSchema }) body: CreateMessage, @Ip() ip: string) {
    return this.messages.create(body, ip);
  }

  @Get('admin/messages')
  list(@Query({ schema: listMessagesSchema }) query: z.infer<typeof listMessagesSchema>) {
    return this.messages.list(query.filter);
  }

  @Patch('admin/messages/:id')
  update(@Param('id', { schema: id }) messageId: string, @Body({ schema: updateMessageSchema }) body: UpdateMessage) {
    return this.messages.update(messageId, body);
  }

  @Delete('admin/messages/:id')
  @HttpCode(204)
  remove(@Param('id', { schema: id }) messageId: string) {
    return this.messages.remove(messageId);
  }
}
