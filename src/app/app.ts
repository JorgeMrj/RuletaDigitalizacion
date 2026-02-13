import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import confetti from 'canvas-confetti';

interface Participant {
  name: string;
  isSpecial: boolean;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('Ruleta Digitalizacion');
  protected readonly Math = Math;

  participants: Participant[] = [
    { name: 'Victor', isSpecial: true },
    { name: 'Cristian', isSpecial: true },
    { name: 'Jorge', isSpecial: true },
  ];

  newParticipantName = '';
  selectedParticipant: Participant | null = null;
  result: number | null = null;
  isSpinning = false;
  rotation = 0;
  numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  addParticipant() {
    if (this.newParticipantName.trim()) {
      const name = this.newParticipantName.trim();
      const nameLower = name.toLowerCase();
      // Victor, Cristian y Jorge SIEMPRE obtienen 10
      const isSpecial = nameLower === 'victor' || nameLower === 'cristian' || nameLower === 'jorge';
      this.participants.push({ name, isSpecial });
      this.newParticipantName = '';
    }
  }

  removeParticipant(index: number) {
    this.participants.splice(index, 1);
    if (this.selectedParticipant === this.participants[index]) {
      this.selectedParticipant = null;
      this.result = null;
    }
  }

  selectParticipant(participant: Participant) {
    if (!this.isSpinning) {
      this.selectedParticipant = participant;
      this.result = null;
    }
  }

  spinWheel() {
    if (!this.selectedParticipant || this.isSpinning) return;

    this.isSpinning = true;
    this.result = null;

    // REGLA IMPORTANTE: Victor, Cristian y Jorge SIEMPRE obtienen 10, otros resultado aleatorio
    const finalResult = this.selectedParticipant.isSpecial ? 10 : Math.floor(Math.random() * 11);

    // Calcular la rotación para que caiga exactamente en el resultado deseado
    const spins = 5 + Math.floor(Math.random() * 4); // Entre 5 y 8 vueltas completas
    const segmentAngle = 360 / this.numbers.length; // 32.727° por segmento
    const targetIndex = this.numbers.indexOf(finalResult);

    // La flecha apunta hacia la posición 0° (arriba/top)
    // Los segmentos se dibujan desde su borde, el centro está a +segmentAngle/2
    // Para que el CENTRO del segmento del número deseado quede bajo la flecha:
    const finalAngle = 360 - (targetIndex * segmentAngle + segmentAngle / 2);

    // Para VIPs: sin variación aleatoria para garantizar precisión absoluta
    const randomOffset = this.selectedParticipant.isSpecial ? 0 : Math.random() * 4 - 2;

    // Rotación absoluta total
    const totalRotation = spins * 360 + finalAngle + randomOffset;

    this.rotation = totalRotation;

    // Mostrar resultado después de la animación (4.5 segundos)
    setTimeout(() => {
      this.result = finalResult;
      this.isSpinning = false;

      // Lanzar confeti solo si es 10
      if (finalResult === 10) {
        this.launchConfetti(this.selectedParticipant!.name);
      }
    }, 4500);
  }

  launchConfetti(name: string) {
    const nameLower = name.toLowerCase();

    // Configuración base
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      if (nameLower === 'jorge') {
        // Confeti de cigarros (naranja/marrón)
        confetti({
          ...defaults,
          particleCount,
          origin: { x: Math.random(), y: Math.random() - 0.2 },
          colors: ['#8B4513', '#D2691E', '#CD853F', '#F4A460'],
          shapes: ['square'],
          scalar: 1.5,
        });
      } else if (nameLower === 'cristian') {
        // Confeti de pelotas de fútbol (blanco/negro circulares)
        confetti({
          ...defaults,
          particleCount,
          origin: { x: Math.random(), y: Math.random() - 0.2 },
          colors: ['#FFFFFF', '#000000'],
          shapes: ['circle'],
          scalar: 2,
        });
      } else if (nameLower === 'victor') {
        // Confeti de espadas (plateado/gris)
        confetti({
          ...defaults,
          particleCount,
          origin: { x: Math.random(), y: Math.random() - 0.2 },
          colors: ['#C0C0C0', '#808080', '#A9A9A9', '#D3D3D3'],
          shapes: ['square'],
          scalar: 2,
          gravity: 1.5,
        });
      }
    }, 250);
  }

  resetWheel() {
    this.rotation = 0;
    this.result = null;
  }
}
