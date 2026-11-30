import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import type { EnvironmentVariables } from '../../config/env.validation';
import { BlogService } from './blog.service';

const INTERVAL_NAME = 'refresh-blogs';

@Injectable()
export class BlogRefreshScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(BlogRefreshScheduler.name);
  private running = false;

  constructor(
    private readonly blogService: BlogService,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  public onApplicationBootstrap(): void {
    const interval = this.config.get('BLOGS_REFRESH_INTERVAL_MS', { infer: true });

    if (interval === 0) {
      this.logger.log('Periodic blog refresh is disabled.');
      return;
    }

    this.schedulerRegistry.addInterval(
      INTERVAL_NAME,
      setInterval(() => void this.refresh(), interval),
    );
    void this.refresh();
  }

  private async refresh(): Promise<void> {
    if (this.running) {
      return;
    }

    this.running = true;
    try {
      const blogs = await this.blogService.refreshAll();
      this.logger.log(`Refreshed ${blogs.length} blogs.`);
    } catch (error) {
      this.logger.error('Blog refresh failed.', error instanceof Error ? error.stack : error);
    } finally {
      this.running = false;
    }
  }
}
