import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./AdminLanding.css"; 
export default function AdminLanding() {
  const canvasRef = useRef(null);
  const particlesRef = useRef(null);
  const navbarRef = useRef(null);
  const navLinksRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const textGlowRef = useRef(null);

  useEffect(() => {
  
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width, height;
    let time = 0;

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    class LightTrail {
      constructor(index, total) {
        this.index = index;
        this.total = total;
        this.points = [];
        this.maxPoints = 120;
        this.speed = 0.003 + index * 0.001;
        this.amplitude = 80 + index * 30;
        this.frequency = 0.8 + index * 0.15;
        this.offset = index * 0.8;
        this.color = this.getColor(index);
        this.glowColor = this.getGlowColor(index);
        this.opacity = 0.6 + index * 0.05;
        this.lineWidth = 2.5 - index * 0.15;
        this.phase = Math.random() * Math.PI * 2;
      }

      getColor(i) {
        return [
          "rgba(120, 40, 255, ",
          "rgba(80, 60, 255, ",
          "rgba(60, 100, 255, ",
          "rgba(100, 150, 255, ",
          "rgba(255, 160, 50, ",
          "rgba(255, 100, 80, ",
          "rgba(200, 60, 200, ",
          "rgba(150, 40, 220, ",
        ][i % 8];
      }

      getGlowColor(i) {
        return [
          "rgba(140, 50, 255, ",
          "rgba(100, 80, 255, ",
          "rgba(80, 120, 255, ",
          "rgba(120, 170, 255, ",
          "rgba(255, 180, 70, ",
          "rgba(255, 120, 100, ",
          "rgba(220, 80, 220, ",
          "rgba(170, 60, 240, ",
        ][i % 8];
      }

      update(t) {
        const centerX = width * 0.35;
        const centerY = height * 0.55;
        this.points = [];

        for (let i = 0; i <= this.maxPoints; i++) {
          const progress = i / this.maxPoints;
          const angle = progress * Math.PI * 1.8 + this.phase;

          const baseX =
            centerX +
            Math.cos(angle + t * this.speed + this.offset) *
              (200 + progress * 300);

          const baseY =
            centerY +
            Math.sin(angle * this.frequency + t * this.speed * 0.5 + this.offset) *
              this.amplitude;

          const waveOffset = Math.sin(progress * Math.PI * 4 + t * 0.5) * 15;

          this.points.push({ x: baseX, y: baseY + waveOffset });
        }
      }

      draw() {
        if (this.points.length < 2) return;

        ctx.save();
        ctx.globalAlpha = this.opacity * 0.3;
        ctx.lineWidth = this.lineWidth * 6;
        ctx.lineCap = "round";
        ctx.strokeStyle = this.glowColor + this.opacity * 0.3 + ")";
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);

        for (let i = 1; i < this.points.length; i++) {
          const prev = this.points[i - 1];
          const curr = this.points[i];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
        }

        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.lineWidth = this.lineWidth;

        const gradient = ctx.createLinearGradient(
          this.points[0].x,
          this.points[0].y,
          this.points[this.points.length - 1].x,
          this.points[this.points.length - 1].y
        );

        gradient.addColorStop(0, this.color + "0)");
        gradient.addColorStop(0.1, this.color + this.opacity * 0.5 + ")");
        gradient.addColorStop(0.5, this.color + this.opacity * 0.9 + ")");
        gradient.addColorStop(0.9, this.color + this.opacity * 0.5 + ")");
        gradient.addColorStop(1, this.color + "0)");

        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);

        for (let i = 1; i < this.points.length; i++) {
          const prev = this.points[i - 1];
          const curr = this.points[i];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
        }

        ctx.stroke();
        ctx.restore();
      }
    }

    const trails = Array.from({ length: 10 }, (_, i) => new LightTrail(i, 10));

    function animate() {
      ctx.clearRect(0, 0, width, height);
      time += 0.016;
      trails.forEach((t) => {
        t.update(time);
        t.draw();
      });
      requestAnimationFrame(animate);
    }

    animate();

    for (let i = 0; i < 50; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.style.left = Math.random() * 100 + "%";
      p.style.top = Math.random() * 100 + "%";
      p.style.animationDelay = Math.random() * 3 + "s";
      p.style.animationDuration = 2 + Math.random() * 3 + "s";
      p.style.width = 1 + Math.random() * 4 + "px";
      p.style.height = p.style.width;
      particlesRef.current.appendChild(p);
    }

    
    const onScroll = () => {
      if (window.scrollY > 50) {
        navbarRef.current.classList.add("scrolled");
      } else {
        navbarRef.current.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", onScroll);

    
    mobileToggleRef.current.addEventListener("click", () => {
      navLinksRef.current.classList.add("active");
      mobileToggleRef.current.innerHTML = '<i class="bi bi-x-lg"></i>';
    });

    navLinksRef.current.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        navLinksRef.current.classList.remove("active");
        mobileToggleRef.current.innerHTML = '<i class="bi bi-list"></i>';
      })
    );

    /* ================= Mouse Parallax ================= */
    document.addEventListener("mousemove", (e) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      textGlowRef.current.style.left = x * 40 - 150 + "px";
      textGlowRef.current.style.top = y * 40 + window.innerHeight * 0.3 - 150 + "px";
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className="navbar" ref={navbarRef}>
        <div className="nav-left">
          <a className="brand" href="#">
            {/* <span className="brand-icon"></span> Company */}
          </a>
          <ul className="nav-links" ref={navLinksRef}>
            {/* <li><a href="#home">Home</a></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#contact">Contact Us</a></li> */}
          </ul>
        </div>

        <div className="nav-right">
          <button className="search-btn"><i className="bi bi-search"></i></button>
          {/* <a href="#signin" className="signin-btn">Sign In</a> */}
          <button className="mobile-toggle" ref={mobileToggleRef}>
            <i className="bi bi-list"></i>
          </button>
        </div>
      </nav>

      <div className="particles-container" ref={particlesRef}></div>
      <div className="vignette"></div>
      <canvas id="lightTrailsCanvas" ref={canvasRef}></canvas>
      <div className="text-glow" ref={textGlowRef}></div>

      <div className="main-content">
        <div className="hero-text">
          <h1 className="welcome-title">Mirrova</h1>
          <p className="hero-description">
            An AI Powered Outfit Analyzer.
          </p>
             {/* Login via Routes */}
             <Link to="/admin/login" className="learn-more-btn">
          Admin  Login
          </Link>
        </div>
      </div>
    </>
  );
}
