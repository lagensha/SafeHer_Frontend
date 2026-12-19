import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';


@Component({
  imports: [RouterLink, RouterLinkActive, FormsModule],
  selector: 'app-chatpage',
  styleUrl: './chatpage.css',
  templateUrl: './chatpage.html',
})

export class Chatpage {}
