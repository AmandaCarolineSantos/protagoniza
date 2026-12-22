import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { Aplicacao } from './app/app';

bootstrapApplication(Aplicacao, appConfig).catch((err) => console.error(err));
