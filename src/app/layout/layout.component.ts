import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, OnInit, QueryList, signal, ViewChild, ViewChildren } from '@angular/core';
import { RouterOutlet, RouterLink } from "@angular/router";
import { CommonModule } from '@angular/common';
import { InputComponent, ButtonComponent, ModalComponent, TabSelector, DropdownComponent } from 'act-ui-core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ChangePasswordService } from '../services/change-password.service';

@Component({
  selector: 'app-layout',
  imports: [FormsModule, ReactiveFormsModule, CommonModule, InputComponent, ButtonComponent, ModalComponent, TabSelector, DropdownComponent],
  templateUrl: './layout.component.html',
  styles: `
  .transition-transform {
    transition: transform 0.7s ease-in-out;
  }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent implements OnInit {
  @ViewChild('emailInput') emailInput!: InputComponent;
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  public changePasswordService = inject(ChangePasswordService);
  public loading = signal(false);
  public loadingLabel = signal('Enviando correo');
  public actualFormStep = signal<"email" | "otpcode" | "new_password" | "redirect">('email');
  public sendCodeBy = signal<"email" | "document">('email');
  public resultModal = signal(false);
  public counter = signal(15);
  public currentIndex = signal(0);
  public intervalId!: any;
  public emailInputValue = signal('');
  public documentInputValue = signal('');
  public documentTypeInputValue = signal('');
  public isEmailValid = computed(() => this.checkValidation('email', this.emailInputValue()));
  public isDocumentValid = computed(() => this.checkValidation('document', this.documentInputValue(), this.documentTypeInputValue()));
  public otpDigits = signal<any[]>(['', '', '', '', '', '']);
  public isOtpValid = computed(() => this.otpDigits().every(digit => digit !== ''));
  public userEmail = signal<string>('');
  public emailError = signal<string>('');
  public documentError = signal<string>('');
  public otpError = signal<string>('');

  public changePasswordForm = new FormGroup({
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\^!@#$%&+*.])/)
    ]),
    confirmPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8)
    ])
  }, { validators: this.passwordMatchValidator.bind(this) });

  public images = [
    'assets/slide-1.webp',
    'assets/slide-2.webp',
    'assets/slide-3.webp',
    'assets/slide-4.webp',
    'assets/slide-5.webp',
  ];

  ngOnInit(): void {
    // CARROUSEL
    this.intervalId = setInterval(() => {
      this.nextImage();
    }, 3500);
  }
  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.handleGlobalKeyDown);
    clearInterval(this.intervalId);
    document.removeEventListener('keydown', this.handleGlobalKeyDown);
  }
  ngAfterViewInit(): void {
    // Hacer focus en el primer input al cargar
    setTimeout(() => {
      const firstInput = this.otpInputs.first;
      if (firstInput) {
        firstInput.nativeElement.focus();
      }
      // Agregar event listener solo para Ctrl+V
      document.addEventListener('keydown', this.handleGlobalKeyDown);
    }, 100);
  }

  // Custom validator to check if passwords match
  private passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const formGroup = control as FormGroup;
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      return { 'passwordMismatch': true };
    }
    return null;
  }
  public nextImage() {
    this.currentIndex.set((this.currentIndex() + 1) % this.images.length);
  }
  public onEmailChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target) {
      this.emailInputValue.set(target.value);
    }
  }
  public onDocumentChange(event: Event) {
    const target = event.target as HTMLInputElement;
    // console.log('Documento', target.value);
    if (target) {
      this.documentInputValue.set(target.value);
    }
  }
  public onDocumentTypeChange(event: any) {
    // console.log('Tipo de documento', event.object.value);
    if (event.object) {
      this.documentTypeInputValue.set(event.object.value);
    }
  }
  public checkValidation(type: 'email' | 'document', value: string | number, documentType?: string) {
    value = value.toString().trim();
    console.log('Tipo de documento', documentType);

    if (type === 'email') {
      const emailRegex =
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(value);
    } else if (type === 'document') {

      let isDocumentValid = false;
      let isDocumentTypeValid = documentType!.length > 0;
      if (documentType === 'CC') {
        const cedulaRegex =
          /^[0-9]{10}$/;
        isDocumentValid = cedulaRegex.test(value);
      } else if (documentType === 'CE') {
        const cedulaExtranjeriaRegex =
          /^[0-9]{12}$/;
        isDocumentValid = cedulaExtranjeriaRegex.test(value);
      } else if (documentType === 'PA') {
        const pasaporteRegex =
          /^[A-Z0-9]{9}$/;
        isDocumentValid = pasaporteRegex.test(value);
      }
      return isDocumentValid && isDocumentTypeValid;
    }
    return false;
  }

  /*** OTP CODE ***/
  public onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Limpiar el valor si no es un número
    if (value && !/^\d*$/.test(value)) {
      input.value = this.otpDigits()[index] || '';
      return;
    }

    // Tomar solo el último carácter si se pega más de uno
    if (value.length > 1) {
      value = value.charAt(value.length - 1);
      input.value = value;
    }

    // Actualizar el modelo
    this.otpDigits.set([...this.otpDigits()]); // Crear nuevo array para forzar la detección de cambios
    this.otpDigits()[index] = value;

    // Mover al siguiente campo si hay un valor y no es el último
    if (value && index < this.otpDigits().length - 1) {
      requestAnimationFrame(() => {
        const nextInput = this.otpInputs.toArray()[index + 1];
        if (nextInput) {
          nextInput.nativeElement.focus();
          nextInput.nativeElement.select();
        }
      });
    }
    console.log(this.otpDigits);
  }
  public onKeyDown(event: KeyboardEvent, index: number): void {
    // Manejar Backspace
    if (event.key === 'Backspace') {
      // Si el campo actual está vacío o estamos en el primer carácter, ir al anterior
      if ((!this.otpDigits()[index] || (event.target as HTMLInputElement).selectionStart === 0) && index > 0) {
        event.preventDefault();

        // Si el campo actual no está vacío, limpiarlo
        if (this.otpDigits()[index]) {
          this.otpDigits.set([...this.otpDigits()]);
          this.otpDigits()[index] = '';
        }
        // Si el campo actual está vacío, limpiar el anterior
        else if (index > 0) {
          this.otpDigits.set([...this.otpDigits()]);
          this.otpDigits()[index - 1] = '';
        }

        // Mover al campo anterior y seleccionar su contenido
        requestAnimationFrame(() => {
          const targetIndex = this.otpDigits()[index] ? index : Math.max(0, index - 1);
          const prevInput = this.otpInputs.toArray()[targetIndex];
          if (prevInput) {
            prevInput.nativeElement.focus();
            prevInput.nativeElement.select();
          }
        });
      }
    }

    // Prevenir entrada de caracteres no numéricos
    if (!/^\d$/.test(event.key) &&
      event.key !== 'Backspace' &&
      event.key !== 'Delete' &&
      event.key !== 'Tab' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight') {
      event.preventDefault();
    }
  }
  public onPaste(event: ClipboardEvent, index: number): void {
    console.log('Paste event triggered', { event, index });
    event.preventDefault();

    try {
      // Try both 'text/plain' and 'text' for better compatibility
      const pastedData = event.clipboardData?.getData('text/plain') ||
        event.clipboardData?.getData('text');

      console.log('Pasted data:', pastedData);

      if (!pastedData) {
        console.log('No pasted data found');
        // Try alternative method to get clipboard data
        navigator.clipboard.readText().then(text => {
          console.log('Clipboard content (via navigator):', text);
          if (text) {
            this.processPastedText(text, index);
          }
        }).catch(err => {
          console.error('Error reading clipboard:', err);
        });
        return;
      }

      this.processPastedText(pastedData, index);

      // Filtrar solo dígitos y limitar al número de campos restantes
      const maxDigits = this.otpDigits.length - index;
      console.log('Max digits to process:', maxDigits);

      const digits = pastedData.replace(/\D/g, '').slice(0, maxDigits).split('');
      console.log('Processed digits:', digits);

      if (digits.length === 0) {
        console.log('No valid digits found in pasted data');
        return;
      }

      // Crear una copia del array para la actualización
      const newOtpDigits = [...this.otpDigits()];
      console.log('Current OTP before paste:', [...newOtpDigits]);

      // Actualizar los dígitos
      digits.forEach((digit, i) => {
        const targetIndex = index + i;
        if (targetIndex < this.otpDigits.length) {
          newOtpDigits[targetIndex] = digit;
        }
      });

      console.log('OTP after paste (before update):', [...newOtpDigits]);

      // Actualizar el modelo de una sola vez
      this.otpDigits.set([...newOtpDigits]);
      console.log('OTP after state update:', this.otpDigits());

      // Enfocar el siguiente campo después del último dígito pegado
      const nextIndex = Math.min(index + digits.length, this.otpDigits().length - 1);
      console.log('Next index to focus:', nextIndex);

      // Usar setTimeout para asegurar que el DOM se actualice primero
      setTimeout(() => {
        const inputs = this.otpInputs.toArray();
        console.log('Available inputs:', inputs.length);

        const nextInput = inputs[nextIndex];
        if (nextInput && nextInput.nativeElement) {
          console.log('Focusing input at index:', nextIndex);
          nextInput.nativeElement.focus();
          nextInput.nativeElement.select();
        } else {
          console.error('Could not find input at index:', nextIndex);
        }
      }, 0);
    } catch (error) {
      console.error('Error in onPaste:', error);
    }
  }
  // Método auxiliar para procesar el texto pegado
  // Cambiado a público para que sea accesible desde el manejador de eventos global
  public processPastedText(text: string, startIndex: number): void {
    console.log('Processing pasted text:', text);

    // Filtrar solo dígitos y limitar al número de campos restantes
    const maxDigits = this.otpDigits.length - startIndex;
    const digits = text.replace(/\D/g, '').slice(0, maxDigits).split('');

    console.log('Extracted digits:', digits);

    if (digits.length === 0) {
      console.log('No valid digits found');
      return;
    }

    // Actualizar los dígitos
    const newOtpDigits = [...this.otpDigits()];
    digits.forEach((digit, i) => {
      const targetIndex = startIndex + i;
      if (targetIndex < this.otpDigits().length) {
        newOtpDigits[targetIndex] = digit;
      }
    });

    // Actualizar el estado una sola vez
    this.otpDigits.set([...newOtpDigits]);

    // Mover el foco al siguiente campo
    const nextIndex = Math.min(startIndex + digits.length, this.otpDigits().length - 1);

    setTimeout(() => {
      const nextInput = this.otpInputs.toArray()[nextIndex];
      if (nextInput?.nativeElement) {
        nextInput.nativeElement.focus();
        nextInput.nativeElement.select();
      }
    }, 10);
  }
  // Manejador para pegar con Ctrl+V
  private handleGlobalKeyDown = (event: KeyboardEvent) => {
    // Solo procesar si es Ctrl+V (o Cmd+V en Mac) y estamos en el primer input
    if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
      event.preventDefault();
      const firstInput = this.otpInputs.first?.nativeElement;

      if (firstInput && document.activeElement === firstInput) {
        // Usar el método estándar de pegado para evitar problemas de permisos
        const pasteHandler = (e: ClipboardEvent) => {
          const pastedText = e.clipboardData?.getData('text/plain') || '';
          if (pastedText && /^\d+$/.test(pastedText)) {
            this.processPastedText(pastedText, 0);
          }
          firstInput.removeEventListener('paste', pasteHandler);
        };

        firstInput.addEventListener('paste', pasteHandler);
        document.execCommand('paste');
      }
    }
  };
  public sendCodeByEmail(): void {
    this.loading.set(true);
    const emailValue = this.emailInputValue();

    if (!emailValue) {
      this.loading.set(false);
      return;
    }

    this.emailError.set('');
    this.changePasswordService.getUserByEmail(emailValue).subscribe({
      next: (user) => {
        this.userEmail.set(user.email);
        this.changePasswordService.generateOtp(user.email).subscribe({
          next: () => {
            this.loading.set(false);
            this.actualFormStep.set('otpcode');
          },
          error: (error: any) => {
            this.loading.set(false);
            console.error('Error al generar OTP:', error);
            this.emailError.set('Error al generar el código. Intente nuevamente.');
          }
        });
      },
      error: (error: any) => {
        this.loading.set(false);
        console.error('Error al buscar usuario por correo:', error);
        if (error.status === 404) {
          this.emailError.set('Usuario no encontrado con este correo electrónico.');
        } else {
          this.emailError.set('Ocurrió un error inesperado. Intente nuevamente.');
        }
      }
    });
  }

  public sendCodeByDocument(): void {
    this.loading.set(true);
    const documentValue = this.documentInputValue();

    if (!documentValue) {
      this.loading.set(false);
      return;
    }

    this.documentError.set('');
    this.changePasswordService.getUserByDocument(documentValue, this.documentTypeInputValue()).subscribe({
      next: (user) => {
        this.userEmail.set(user.email);
        this.changePasswordService.generateOtp(user.email).subscribe({
          next: () => {
            this.loading.set(false);
            this.actualFormStep.set('otpcode');
          },
          error: (error: any) => {
            this.loading.set(false);
            console.error('Error al generar OTP:', error);
            this.documentError.set('Error al generar el código. Intente nuevamente.');
          }
        });
      },
      error: (error: any) => {
        this.loading.set(false);
        console.error('Error al buscar usuario por documento:', error);
        if (error.status === 404) {
          this.documentError.set('Usuario no encontrado con este documento.');
        } else {
          this.documentError.set('Ocurrió un error inesperado. Intente nuevamente.');
        }
      }
    });
  }

  public isOtpExpired = signal(false);

  public verifyCode(): void {
    this.loading.set(true);
    const code = this.otpDigits().join('');
    console.log('Código ingresado:', code);
    this.otpError.set('');
    this.isOtpExpired.set(false);

    this.changePasswordService.validateOtp(this.userEmail(), code).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response && response.valid) {
          this.actualFormStep.set('new_password');
        } else {
          console.error('Código inválido');
          this.otpError.set('El código ingresado es incorrecto.');
        }
      },
      error: (error: any) => {
        this.loading.set(false);
        console.error('Error al verificar el código:', error);

        if (error.status === 429) {
          // Bloqueado por intentos
          const message = error.error?.message || 'Has excedido el número máximo de intentos.';
          this.otpError.set(message);
          this.isOtpExpired.set(false);
        } else if (error.status === 401) {
          // Código expirado
          const message = error.error?.message || 'El código ha expirado.';
          this.otpError.set(message);
          this.isOtpExpired.set(true);
        } else {
          this.otpError.set('Ocurrió un error al verificar el código.');
          this.isOtpExpired.set(false);
        }
      }
    });
  }

  public restartProcess(): void {
    this.otpDigits.set(['', '', '', '', '', '']);
    this.otpError.set('');
    this.isOtpExpired.set(false);
    this.actualFormStep.set('email');
  }

  public changePassword(): void {
    this.loading.set(true);
    const password = this.changePasswordForm.value.password;
    if (!password) {
      this.loading.set(false);
      return;
    }
    console.log('Contraseña ingresada:', password);
    this.changePasswordService.updatePassword(this.userEmail(), password).subscribe({
      next: () => {
        this.loading.set(false);
        this.actualFormStep.set('redirect');
        this.showResultModal();
        this.startCountDown();
      },
      error: (error: any) => {
        this.loading.set(false);
        console.error('Error al cambiar la contraseña:', error);
        // this.showResultModal(); // Maybe show error modal instead?
      }
    });
  }
  public showResultModal(): void {
    this.resultModal.set(true);
    setTimeout(() => {
      this.resultModal.set(false);
    }, 3000);
  }
  public startCountDown(): void {
    this.counter.set(15);
    const interval = setInterval(() => {
      this.counter.set(this.counter() - 1);
      if (this.counter() === 0) {
        clearInterval(interval);
        this.redirect();
      }
    }, 1000);
  }
  public redirect(): void {
    window.location.href = "https://reclutador-qa.partnerdavinci.com/sign-in";
  }
  public closeResultModal(): void {
    this.resultModal.set(false);
  }
  public changeSendCodeBy(event: string): void {
    console.log('Event:', event);
    if (event === 'Correo') {
      this.sendCodeBy.set('email');
      this.documentInputValue.set('');
      this.documentTypeInputValue.set('');
    } else if (event === 'Documento de identidad') {
      this.emailInputValue.set('');
      this.sendCodeBy.set('document');
    }
  }
}
