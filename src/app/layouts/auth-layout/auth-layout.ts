import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastCenter } from '../../shared/components/toast-center/toast-center';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, ToastCenter],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
})
export class AuthLayout {}
