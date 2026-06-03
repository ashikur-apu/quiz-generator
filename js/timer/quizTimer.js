/**
 * BrainyQ Live Timer System
 */
export class QuizTimer {
  constructor(onTick) {
    this.seconds = 0;
    this.timerId = null;
    this.onTick = onTick; // Callback that receives formatted (HH:MM:SS) string and raw seconds
  }

  start(initialSeconds = 0) {
    this.seconds = initialSeconds;
    this.stop(); // Clear any existing timer
    
    this.timerId = setInterval(() => {
      this.seconds++;
      if (this.onTick) {
        this.onTick(this.getFormattedTime(), this.seconds);
      }
    }, 1000);
    
    // Immediate callback on start
    if (this.onTick) {
      this.onTick(this.getFormattedTime(), this.seconds);
    }
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    return this.seconds;
  }

  getFormattedTime() {
    const hrs = Math.floor(this.seconds / 3600);
    const mins = Math.floor((this.seconds % 3600) / 60);
    const secs = this.seconds % 60;

    const pad = (num) => String(num).padStart(2, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
}
export default QuizTimer;
