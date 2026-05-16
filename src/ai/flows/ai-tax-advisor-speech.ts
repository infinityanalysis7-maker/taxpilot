
'use server';
/**
 * @fileOverview AI Text-to-Speech for Tax Advisor responses.
 *
 * - aiTaxAdvisorSpeech - Converts text to audio data URI using Gemini TTS.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import * as wav from 'wav';

const AITaxAdvisorSpeechInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
});

const AITaxAdvisorSpeechOutputSchema = z.object({
  audioUri: z.string().describe('The audio data URI in WAV format.'),
});

export async function aiTaxAdvisorSpeech(input: { text: string }): Promise<{ audioUri: string }> {
  return aiTaxAdvisorSpeechFlow(input);
}

const aiTaxAdvisorSpeechFlow = ai.defineFlow(
  {
    name: 'aiTaxAdvisorSpeechFlow',
    inputSchema: AITaxAdvisorSpeechInputSchema,
    outputSchema: AITaxAdvisorSpeechOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: input.text,
    });

    if (!media) {
      throw new Error('No audio media returned from AI model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);
    
    return {
      audioUri: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', function (d: Buffer) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
