import {boardChanges, boardProjection, sampleBoard} from './vision.mjs';

export const CORNERS = ['a8', 'h8', 'h1', 'a1'];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export class BoardCamera {
  #video;
  #canvas = document.createElement('canvas');
  #context = this.#canvas.getContext('2d', {willReadFrequently: true});
  #request = 0;
  corners = [];
  reference = null;

  constructor(video) {
    this.#video = video;
  }

  async start() {
    const request = ++this.#request;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access needs a secure page. You can play on screen.');
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {facingMode: {ideal: 'environment'}, width: {ideal: 1280}}, audio: false,
    });
    if (request !== this.#request) {
      stream.getTracks().forEach(track => track.stop());
      return false;
    }
    this.#video.srcObject = stream;
    await this.#video.play();
    return request === this.#request;
  }

  stop() {
    this.#request++;
    this.#video.srcObject?.getTracks().forEach(track => track.stop());
    this.#video.srcObject = null;
    this.corners = [];
    this.reference = null;
  }

  mark(event) {
    if (this.corners.length >= CORNERS.length || !this.#video.videoWidth) return;
    const {left, top, width, height} = this.#video.getBoundingClientRect();
    this.corners.push({x: (event.clientX - left) / width, y: (event.clientY - top) / height});
    if (this.corners.length === 4) {
      try {
        boardProjection(this.corners);
      } catch (error) {
        this.corners = [];
        throw error;
      }
    }
  }

  swapSides() {
    const [a8, h8, h1, a1] = this.corners;
    this.corners = [h1, a1, a8, h8];
  }

  #sample(projection) {
    const {videoWidth, videoHeight, readyState} = this.#video;
    if (readyState < 2 || !videoWidth) throw new Error('Camera is not ready yet.');
    const scale = Math.min(1, 720 / Math.max(videoWidth, videoHeight));
    const width = Math.round(videoWidth * scale);
    const height = Math.round(videoHeight * scale);
    if (width !== this.#canvas.width || height !== this.#canvas.height) {
      this.#canvas.width = width;
      this.#canvas.height = height;
    }
    this.#context.drawImage(this.#video, 0, 0, width, height);
    return sampleBoard(this.#context.getImageData(0, 0, width, height), projection);
  }

  async read() {
    const project = boardProjection(this.corners);
    const request = this.#request;
    let samples = this.#sample(project);
    let stable = 0;
    for (let attempt = 0; attempt < 8; attempt++) {
      await delay(110);
      if (request !== this.#request) throw new Error('Camera stopped.');
      const next = this.#sample(project);
      const largest = Math.max(...boardChanges(samples, next));
      samples = next;
      stable = largest < 5 ? stable + 1 : 0;
      if (stable === 2) return samples;
    }
    throw new Error('Keep hands off the board for a moment, then try again.');
  }
}
