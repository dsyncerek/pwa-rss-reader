// Nest loads reflect-metadata at runtime; class-transformer decorators need it in tests too
import 'reflect-metadata';
import { Logger } from '@nestjs/common';

// expected errors in tests would otherwise be printed by Nest's logger
Logger.overrideLogger(false);
