import { useEffect, useRef } from 'react';

const LiveBackground = () => {
  const canvasRef = useRef(null);
  const jellyfishRef = useRef(null);
  const animationFrameRef = useRef(null);
  const timeRef = useRef(0);

  const colors = ['#00C9FF', '#0084FF', '#0066CC', '#004B99'];

  class Jellyfish {
    constructor(centerX, centerY, colors) {
      this.centerX = centerX;
      this.centerY = centerY;
      this.colors = colors;
      this.bellParticles = [];
      this.tentacles = [];
      
      this.createBell();
      
      const numTentacles = 12;
      for (let i = 0; i < numTentacles; i++) {
        this.tentacles.push(new Tentacle(i, numTentacles, colors));
      }
    }

    createBell() {
      const bellRadius = 180;
      const bellHeight = 90;
      const layers = 18;
      
      for (let layer = 0; layer < layers; layer++) {
        const t = layer / layers;
        const layerRadius = t * bellRadius;
        
        let height;
        if (t < 0.3) {
          height = -bellHeight * 0.95;
        } else {
          const edgeT = (t - 0.3) / 0.7;
          height = -bellHeight * 0.95 + (edgeT * edgeT * bellHeight * 0.95);
        }
        
        const particlesInLayer = Math.floor(30 + layer * 15);
        
        for (let i = 0; i < particlesInLayer; i++) {
          const rotAngle = (i / particlesInLayer) * Math.PI * 2;
          this.bellParticles.push({
            angle: rotAngle,
            radius: layerRadius,
            baseHeight: height,
            phase: Math.random() * Math.PI * 2,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            size: 1.2 + Math.random() * 0.4
          });
        }
      }
    }

    update(time, centerX, centerY) {
      this.centerX = centerX;
      this.centerY = centerY;
      
      this.tentacles.forEach(tentacle => {
        tentacle.update(time, centerX, centerY);
      });
    }

    draw(ctx, time) {
      this.bellParticles.forEach(particle => {
        const pulse = Math.sin(time * 2 + particle.phase) * 2;
        const rotation = time * 0.15;
        
        const x = this.centerX + Math.cos(particle.angle + rotation) * (particle.radius + pulse);
        const y = this.centerY + particle.baseHeight + Math.sin(time * 2 + particle.phase) * 3;
        
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      ctx.globalAlpha = 1;
      
      this.tentacles.forEach(tentacle => {
        tentacle.draw(ctx);
      });
    }

    updateColors(colors) {
      this.colors = colors;
      this.bellParticles.forEach(particle => {
        particle.color = colors[Math.floor(Math.random() * colors.length)];
      });
      this.tentacles.forEach(tentacle => {
        tentacle.updateColors(colors);
      });
    }
  }

  class Tentacle {
    constructor(index, total, colors) {
      this.index = index;
      this.baseAngle = (index / total) * Math.PI * 2;
      this.particles = [];
      this.numSegments = 100;
      this.colors = colors;
      this.phase = Math.random() * Math.PI * 2;
      this.waveOffset = Math.random() * Math.PI * 2;
      
      for (let i = 0; i < this.numSegments; i++) {
        this.particles.push({
          x: 0,
          y: 0,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 1.2,
          opacity: 1
        });
      }
    }

    update(time, centerX, centerY) {
      for (let i = 0; i < this.numSegments; i++) {
        const t = i / this.numSegments;
        const length = t * 450;
        
        const baseAngle = this.baseAngle + time * 0.08;
        
        const startX = centerX + Math.cos(baseAngle) * (5 + t * 15);
        const startY = centerY - 10;
        
        const wave1 = Math.sin(time * 1.0 - t * 6 + this.waveOffset) * (30 + t * 40);
        const wave2 = Math.cos(time * 0.8 - t * 4 + this.phase) * (15 + t * 25);
        const wave3 = Math.sin(time * 0.5 + t * 8) * 10;
        
        const sway = Math.sin(time * 0.4 + this.index) * 20;
        
        const perpAngle = baseAngle + Math.PI / 2;
        const lateralOffset = wave1 + wave2;
        
        const expansionX = Math.cos(baseAngle) * t * 60;
        const expansionY = t * 400;
        
        this.particles[i].x = startX + 
                              Math.cos(perpAngle) * lateralOffset + 
                              expansionX +
                              sway * t;
        this.particles[i].y = startY + expansionY + wave3;
        
        this.particles[i].opacity = 1 - (t * 0.5);
        this.particles[i].size = 1.2 - (t * 0.7);
      }
    }

    draw(ctx) {
      this.particles.forEach((particle, i) => {
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, Math.max(0.3, particle.size), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    updateColors(colors) {
      this.colors = colors;
      this.particles.forEach(particle => {
        particle.color = colors[Math.floor(Math.random() * colors.length)];
      });
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let centerX = window.innerWidth / 2;
    let centerY = window.innerHeight / 3;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      centerX = canvas.width / 2;
      centerY = canvas.height / 3;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    jellyfishRef.current = new Jellyfish(centerX, centerY, colors);

    const animate = () => {
      timeRef.current += 0.025;
      
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const jellyCenterX = centerX + Math.sin(timeRef.current * 0.5) * 25;
      const jellyCenterY = centerY + Math.cos(timeRef.current * 0.4) * 15;

      jellyfishRef.current.update(timeRef.current, jellyCenterX, jellyCenterY);
      jellyfishRef.current.draw(ctx, timeRef.current);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#0a0a0a] overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
      
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <div className="mb-4">
          <svg className="w-16 h-16 mx-auto text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-gray-300 mb-2">No internet</h2>
        <p className="text-gray-500 mb-6">Check your connection and try again</p>
        
        <div className="backdrop-blur-sm bg-white/5 rounded-lg p-4 max-w-xs mx-auto text-left border border-white/10">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Status:</span>
              <span className="text-red-400">Disconnected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">IP Address:</span>
              <span className="text-gray-300">192.168.1.1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Gateway:</span>
              <span className="text-gray-300">192.168.1.254</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">DNS:</span>
              <span className="text-gray-300">8.8.8.8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Packets lost:</span>
              <span className="text-red-400">100%</span>
            </div>
          </div>
        </div>
        
        <button className="mt-6 px-6 py-2 bg-[#00C9FF]/20 hover:bg-[#00C9FF]/30 text-[#00C9FF] rounded-lg transition-colors duration-200 border border-[#00C9FF]/30">
          Retry connection
        </button>
      </div>
    </div>
  );
};

export default LiveBackground;