import { Component } from '@angular/core';
import { Ground, Ink } from '../paint';

@Component({
  selector: 'app-desktop',
  imports: [Ground, Ink],
  templateUrl: './desktop.html',
  styleUrls: ['../showcase.css', './desktop.css'],
})
export class Desktop {}
