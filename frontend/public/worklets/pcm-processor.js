class PCMProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const settings = options.processorOptions || {};
    this.targetSampleRate = settings.targetSampleRate || 16000;
    this.chunkSize = settings.chunkSize || 2048;
    this.resampleStep = sampleRate / this.targetSampleRate;
    this.inputIndex = -1;
    this.nextOutputPosition = 0;
    this.previousSample = 0;
    this.output = new Int16Array(this.chunkSize);
    this.outputIndex = 0;

    this.port.onmessage = event => {
      if (event.data && event.data.type === "flush") this.flush();
    };
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (output) {
      for (let channel = 0; channel < output.length; channel++) output[channel].fill(0);
    }
    if (!input || !input[0]) return true;

    const channelData = input[0];
    for (let i = 0; i < channelData.length; i++) {
      const currentSample = channelData[i];
      if (this.inputIndex < 0) {
        this.inputIndex = 0;
        this.previousSample = currentSample;
        this.emitSample(currentSample);
        this.nextOutputPosition += this.resampleStep;
        continue;
      }

      const currentPosition = this.inputIndex + 1;
      while (this.nextOutputPosition <= currentPosition) {
        const fraction = Math.max(0, Math.min(1, this.nextOutputPosition - this.inputIndex));
        const interpolated = this.previousSample + (currentSample - this.previousSample) * fraction;
        this.emitSample(interpolated);
        this.nextOutputPosition += this.resampleStep;
      }
      this.inputIndex = currentPosition;
      this.previousSample = currentSample;
    }
    return true;
  }

  emitSample(value) {
    const sample = Math.max(-1, Math.min(1, value));
    this.output[this.outputIndex++] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    if (this.outputIndex >= this.chunkSize) this.flush();
  }

  flush() {
    if (!this.outputIndex) return;
    const chunk = new Int16Array(this.outputIndex);
    chunk.set(this.output.subarray(0, this.outputIndex));
    this.port.postMessage(chunk.buffer, [chunk.buffer]);
    this.outputIndex = 0;
  }
}

registerProcessor("pcm-processor", PCMProcessor);
