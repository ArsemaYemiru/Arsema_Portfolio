import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SkipThrottle } from '@nestjs/throttler';
import { z } from 'zod';
import { GithubService } from './github.service.js';
import { createProjectSchema, listReposSchema, updateRepoSchema, type CreateProject, type UpdateRepo } from './github.schemas.js';

const id = z.string().min(1).max(64);

@Controller()
export class GithubController {
  constructor(private readonly github: GithubService) {}

  @Public()
  @SkipThrottle()
  @Get('projects/github')
  listPublished() {
    return this.github.listPublished();
  }

  @Public()
  @SkipThrottle()
  @Get('projects/github/activity')
  activity() {
    return this.github.publicActivity();
  }

  @Get('admin/repos')
  list(@Query({ schema: listReposSchema }) query: z.infer<typeof listReposSchema>) {
    return this.github.listForAdmin(query.status);
  }

  /** Adds a project by hand, for work that has no public repository. */
  @Post('admin/repos')
  create(@Body({ schema: createProjectSchema }) body: CreateProject) {
    return this.github.createManual(body);
  }

  @Post('admin/repos/sync')
  @HttpCode(200)
  sync() {
    return this.github.sync();
  }

  @Post('admin/repos/seen')
  @HttpCode(204)
  markSeen() {
    return this.github.markAllSeen();
  }

  @Patch('admin/repos/:id')
  update(@Param('id', { schema: id }) repoId: string, @Body({ schema: updateRepoSchema }) body: UpdateRepo) {
    return this.github.update(repoId, body);
  }

  @Delete('admin/repos/:id')
  @HttpCode(204)
  remove(@Param('id', { schema: id }) repoId: string) {
    return this.github.removeManual(repoId);
  }
}
