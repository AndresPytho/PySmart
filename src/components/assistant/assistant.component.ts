
import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, GeminiResponse } from '../../services/gemini.service';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  sources?: { title: string; uri: string }[];
}

@Component({
  selector: 'app-assistant',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assistant.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantComponent {
  private geminiService = inject(GeminiService);

  conversation = signal<Message[]>([
    {
      sender: 'ai',
      text: 'Hola, soy tu asistente fiscal. Puedo ayudarte con preguntas sobre la facturación electrónica DIAN y otras regulaciones en Colombia. ¿En qué puedo ayudarte hoy?'
    }
  ]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  userInput = signal('');
  isConfigured = signal(this.geminiService.isConfigured());

  async sendMessage() {
    const prompt = this.userInput().trim();
    if (!prompt || this.isLoading()) return;

    this.conversation.update(c => [...c, { sender: 'user', text: prompt }]);
    this.userInput.set('');
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const response = await this.geminiService.getFiscalInfo(prompt);
      this.conversation.update(c => [...c, { sender: 'ai', text: response.text, sources: response.sources }]);
    } catch (e: any) {
      this.error.set(e.message || 'Ocurrió un error al contactar al asistente.');
      this.conversation.update(c => [...c, { sender: 'ai', text: 'Lo siento, no pude procesar tu solicitud en este momento.' }]);
    } finally {
      this.isLoading.set(false);
    }
  }

  handleInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userInput.set(input.value);
  }

  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
